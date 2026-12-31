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

test('first definition wins for duplicate operations and schemas', () => {
  const spec = mergeDefinitions([
    {
      slug: 'pt',
      definition: definition('/v3/x', { type: 'string', description: 'Olá' }),
    },
    {
      slug: 'en',
      definition: definition('/v3/x', { type: 'integer', description: 'Hi' }),
    },
  ]);
  assert.equal(spec.paths['/v3/x'].get['x-source'], 'pt');
  assert.equal(spec.components.schemas.A.type, 'string');
  assert.equal(spec.components.schemas.A.description, 'Olá');
});

test('retries transient failures and stops immediately on non-transient ones', async () => {
  const { fetch, calls } = fakeSite({
    'op-1': (attempt) =>
      attempt < 3
        ? new Response('', { status: 429, headers: { 'retry-after': '1' } })
        : new Response(page(definition('/v3/op-1'))),
    'op-2': () => new Response('', { status: 404 }),
  });
  const waits = [];
  await assert.rejects(
    buildSpec({ ...quiet, fetch, wait: async (ms) => waits.push(ms) }),
    /1 of 41 pages failed; nothing was written/,
  );
  assert.equal(calls['op-1'], 3);
  assert.equal(calls['op-2'], 1);
  assert.deepEqual(waits, [1000, 1000]);
});

test('aborts on a non-category page without OpenAPI definition', async () => {
  const { fetch } = fakeSite({ 'op-7': () => new Response('# Sem definição') });
  await assert.rejects(
    buildSpec({ ...quiet, fetch }),
    /1 of 41 pages failed; nothing was written/,
  );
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

test('does not write when a page fails or operations drop sharply', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'asaas-spec-'));
  t.after(() => rm(directory, { recursive: true }));
  const output = join(directory, 'api.json');
  await sync({ ...quiet, output, fetch: fakeSite().fetch });
  const before = await readFile(output, 'utf8');

  const broken = fakeSite({ 'op-1': () => new Response('', { status: 500 }) });
  await assert.rejects(
    sync({ ...quiet, output, fetch: broken.fetch }),
    /1 of 41 pages failed; nothing was written/,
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
  const normalized = normalize({
    properties: {
      example: { type: 'string', format: 'date', example: null },
      name: { type: 'string', example: 'x' },
    },
  });
  assert.deepEqual(normalized, {
    properties: {
      example: { format: 'date', type: 'string', 'x-null-example': true },
      name: { type: 'string' },
    },
  });
  assert.deepEqual(Object.keys(normalized.properties.example), [
    'format',
    'type',
    'x-null-example',
  ]);
  const spec = mergeDefinitions([
    { slug: 'a', definition: definition('/v3/a') },
    {
      slug: 'b',
      definition: definition('/v3/b', { type: 'string', example: null }),
    },
  ]);
  assert.equal(spec['x-schema-conflicts'], undefined);
});
