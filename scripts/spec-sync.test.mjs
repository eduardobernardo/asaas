import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  buildSpec,
  extractDefinition,
  mergeDefinitions,
  normalize,
  parseIndex,
  sync,
} from './spec-sync.mjs';

const BASE = 'https://docs.asaas.com/reference';

const index = (slugs) =>
  [
    '## Referência / Reference: Introdução',
    `- [Limites](${BASE}/limites.md)`,
    '## Referência / Reference: Asaas',
    `- [Clientes](${BASE}/clientes.md)`,
    ...slugs.map((slug) => `  - [${slug}](${BASE}/${slug}.md): **x** [y](z)`),
    '## Referência / Reference: English reference',
    `  - [Create](${BASE}/create.md)`,
  ].join('\n');

const page = (definition) =>
  `# Página\n\n# OpenAPI definition\n\n\`\`\`json\n${JSON.stringify(
    definition,
    null,
    2,
  )}\n\`\`\`\n`;

const definition = (path, schema = { type: 'string' }, extra = {}) => ({
  paths: {
    [path]: {
      get: {
        summary: path,
        security: [],
        responses: {
          200: {
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/A' },
              },
            },
          },
        },
        ...extra,
      },
    },
  },
  components: { schemas: { A: schema } },
});

/** 40 operations, so that one failed page stays under the 5% limit. */
const slugs = Array.from({ length: 40 }, (_, i) => `op-${i}`);

function fakeSite(overrides = {}, listed = slugs) {
  const calls = {};
  const fetch = async (url) => {
    const slug = url.slice(BASE.length + 1).replace(/\.md$/, '');
    calls[slug] = (calls[slug] ?? 0) + 1;
    if (slug === 'llms.txt') return new Response(index(listed));
    if (slug === 'clientes') return new Response('# Clientes');
    const override = overrides[slug];
    if (override) return override(calls[slug]);
    return new Response(page(definition(`/v3/${slug}`)));
  };
  return { fetch, calls };
}

const quiet = { wait: async () => {}, log: () => {} };

test('reads only the Portuguese section of the index', () => {
  assert.deepEqual(
    parseIndex(index(['a', 'b'])).map(({ slug, isCategory }) => [
      slug,
      isCategory,
    ]),
    [
      ['clientes', true],
      ['a', false],
      ['b', false],
    ],
  );
  assert.throws(() => parseIndex('# nothing'), /section not found/);
});

test('extracts the definition, and tells absent from broken', () => {
  assert.equal(extractDefinition('# Clientes'), null);
  assert.deepEqual(extractDefinition(page({ paths: {} })), { paths: {} });
  assert.throws(() =>
    extractDefinition('# OpenAPI definition\n\n```json\n{oops\n```'),
  );
});

test('normalizes without touching properties named like keywords', () => {
  const result = normalize({
    type: 'object',
    example: {},
    deprecated: false,
    required: ['b', 'a'],
    properties: {
      example: { type: 'string', enum: ['B', 'A', 'B'], example: 'x' },
      description: { type: 'string', description: 'Texto' },
      deprecated: { type: 'boolean', nullable: true },
    },
  });
  assert.equal(
    JSON.stringify(result),
    JSON.stringify({
      properties: {
        deprecated: { nullable: true, type: 'boolean' },
        description: { description: 'Texto', type: 'string' },
        example: { enum: ['A', 'B'], type: 'string' },
      },
      required: ['a', 'b'],
      type: 'object',
    }),
  );
});

test('first page wins, and text differences are not a conflict', () => {
  const spec = mergeDefinitions([
    {
      slug: 'pt',
      definition: definition('/v3/x', { type: 'string', description: 'Olá' }),
    },
    {
      slug: 'en',
      definition: definition('/v3/x', { type: 'string', description: 'Hi' }),
    },
  ]);
  assert.equal(spec.paths['/v3/x'].get['x-source'], 'pt');
  assert.equal(spec.components.schemas.A.description, 'Olá');
  assert.equal('x-schema-conflicts' in spec, false);
});

test('reports schemas with the same name and different structures', async () => {
  const other = {
    type: 'object',
    properties: { description: { type: 'string' } },
  };
  const { fetch } = fakeSite({
    'op-1': () => new Response(page(definition('/v3/op-1', other))),
  });
  const logs = [];
  const spec = await buildSpec({ ...quiet, fetch, log: (l) => logs.push(l) });
  const variants = spec['x-schema-conflicts'].A;
  assert.equal(variants.length, 2);
  assert.deepEqual(variants[1], { pages: ['op-1'], schema: other });
  assert.match(logs.join('\n'), /Schema conflict: A/);
});

test('a property called description counts as structure', () => {
  const schema = (name) => ({
    type: 'object',
    properties: { [name]: { type: 'string' } },
  });
  const spec = mergeDefinitions([
    { slug: 'a', definition: definition('/a', schema('description')) },
    { slug: 'b', definition: definition('/b', schema('title')) },
  ]);
  assert.equal(spec['x-schema-conflicts'].A.length, 2);
});

test('retries transient failures only', async () => {
  const { fetch, calls } = fakeSite({
    'op-1': (attempt) =>
      attempt < 3
        ? new Response('', { status: 429, headers: { 'retry-after': '1' } })
        : new Response(page(definition('/v3/op-1'))),
    'op-2': () => new Response('', { status: 404 }),
  });
  const waits = [];
  const spec = await buildSpec({
    ...quiet,
    fetch,
    wait: async (ms) => waits.push(ms),
  });
  assert.equal(calls['op-1'], 3);
  assert.equal(calls['op-2'], 1);
  assert.deepEqual(waits, [1000, 1000]);
  assert.ok(spec.paths['/v3/op-1']);
});

test('a failed page keeps its committed operation and schemas', async () => {
  const previous = await buildSpec({ ...quiet, fetch: fakeSite().fetch });
  const failures = [
    () => new Response('', { status: 500 }),
    () => new Response('# Sem definição'),
  ];
  for (const failure of failures) {
    const { fetch } = fakeSite({ 'op-7': failure });
    const spec = await buildSpec({ ...quiet, fetch, previous });
    assert.deepEqual(spec, previous);
  }
});

test('a fresh schema replaces the one kept from a failed page', async () => {
  const previous = await buildSpec({ ...quiet, fetch: fakeSite().fetch });
  const changed = Object.fromEntries(
    slugs.map((slug) => [
      slug,
      () => new Response(page(definition(`/v3/${slug}`, { type: 'integer' }))),
    ]),
  );
  changed['op-0'] = () => new Response('', { status: 500 });
  const { fetch } = fakeSite(changed);
  const spec = await buildSpec({ ...quiet, fetch, previous });
  assert.equal(spec.components.schemas.A.type, 'integer');
  assert.equal('x-schema-conflicts' in spec, false);
  assert.ok(spec.paths['/v3/op-0']);
});

test('writes sorted output, identical on every run', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'asaas-spec-'));
  t.after(() => rm(directory, { recursive: true }));
  const output = join(directory, 'spec', 'api.json');

  await sync({ ...quiet, output, fetch: fakeSite().fetch });
  const first = await readFile(output, 'utf8');
  await sync({ ...quiet, output, fetch: fakeSite().fetch });
  assert.equal(await readFile(output, 'utf8'), first);
  const paths = Object.keys(JSON.parse(first).paths);
  assert.deepEqual(paths, [...paths].sort());
});

test('does not write when the result is suspicious', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'asaas-spec-'));
  t.after(() => rm(directory, { recursive: true }));
  const output = join(directory, 'api.json');
  await sync({ ...quiet, output, fetch: fakeSite().fetch });
  const before = await readFile(output, 'utf8');

  const down = () => new Response('', { status: 404 });
  const broken = fakeSite({ 'op-1': down, 'op-2': down, 'op-3': down });
  await assert.rejects(
    sync({ ...quiet, output, fetch: broken.fetch }),
    /3 of 41 pages failed/,
  );
  const shrunk = fakeSite({}, slugs.slice(0, 30));
  await assert.rejects(
    sync({ ...quiet, output, fetch: shrunk.fetch }),
    /dropped from 40 to 30/,
  );
  assert.equal(await readFile(output, 'utf8'), before);

  await sync({ ...quiet, output, fetch: shrunk.fetch, allowDrop: true });
  assert.notEqual(await readFile(output, 'utf8'), before);
});

test('keeps null examples, the only sign of a nullable field', () => {
  assert.deepEqual(
    normalize({
      properties: {
        example: { type: 'string', example: null },
        name: { type: 'string', example: 'x' },
      },
    }),
    {
      properties: {
        example: { 'x-null-example': true, type: 'string' },
        name: { type: 'string' },
      },
    },
  );
  const spec = mergeDefinitions([
    { slug: 'a', definition: definition('/v3/a') },
    {
      slug: 'b',
      definition: definition('/v3/b', { type: 'string', example: null }),
    },
  ]);
  assert.equal(spec['x-schema-conflicts'], undefined);
});
