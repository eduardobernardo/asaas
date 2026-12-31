#!/usr/bin/env node
// Markdown report about spec/asaas-openapi.json: what changed since the
// committed version and how much of the API the SDK covers. Text coming from
// the documentation is untrusted, so it is always escaped (see `text`/`code`).
import { execFileSync } from 'node:child_process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import ts from 'typescript';
import { operationsOf, readSpec, SPEC_PATH } from './spec-sync.mjs';

const REQUESTS_TABLE = 'src/tests/requests.test.ts';
const ENUMS_DIR = 'src/enums';
const HTTP_VERBS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
/** A change repeated in more operations than this is listed only once. */
const SHARED_CHANGE_THRESHOLD = 3;

// --------------------------------------------------------------- markdown

const oneLine = (value) => String(value).replace(/\s+/g, ' ').trim();
const code = (value) =>
  `\`${oneLine(value).replaceAll('`', "'").replaceAll('|', '\\|')}\``;
const text = (value) =>
  oneLine(value)
    .replace(/[\\`*_{}[\]<>|~]/g, '\\$&')
    // Zero-width space: no mentions, issue references or autolinks.
    .replace(/[@#]|:(?=\/\/)|www(?=\.)/g, '$&\u200b');

// ------------------------------------------------------------- operations

const stripPrefix = (path) => path.replace(/^\/v3(?=\/)/, '');
const trimSlash = (path) => path.replace(/(?<=.)\/+$/, '');

/**
 * Operations by verb and path. The documentation repeats some of them with a
 * trailing slash (e.g. credit card variants); those are the same endpoint.
 */
function uniqueOperations(spec) {
  const unique = new Map();
  for (const { path, method, operation } of operationsOf(spec)) {
    const verb = method.toUpperCase();
    const route = trimSlash(stripPrefix(path));
    const key = `${verb} ${route.replace(/\{[^}]*\}/g, '{}')}`;
    if (!unique.has(key)) unique.set(key, { key, verb, route, operation });
  }
  return unique;
}

// ------------------------------------------------------------------- diff

function resolveRef(spec, node) {
  const seen = new Set();
  while (node?.$ref && !seen.has(node.$ref)) {
    seen.add(node.$ref);
    node = node.$ref
      .slice(2)
      .split('/')
      .reduce((parent, key) => parent?.[key], spec);
  }
  return node ?? {};
}

/** Every parameter and body field of an operation: Map(location → field). */
export function flattenOperation(spec, operation) {
  const fields = new Map();

  const visit = (location, node, required, ancestors) => {
    const isCycle = node?.$ref && ancestors.includes(node.$ref);
    const schema = resolveRef(spec, node);
    const parents = node?.$ref ? [...ancestors, node.$ref] : ancestors;
    const current = fields.get(location);
    fields.set(location, {
      type:
        schema.type ?? current?.type ?? (schema.properties ? 'object' : '?'),
      format: schema.format ?? current?.format,
      required: Boolean(required),
      nullable: Boolean(schema.nullable),
      deprecated: Boolean(schema.deprecated),
      // Asaas repeats the enum of the items on the array itself.
      enum:
        schema.type === 'array' && schema.items
          ? undefined
          : schema.enum ?? current?.enum,
      limits: ['minimum', 'maximum', 'minLength', 'maxLength', 'pattern']
        .filter((key) => schema[key] !== undefined)
        .map((key) => `${key}=${schema[key]}`)
        .join(', '),
    });
    if (isCycle) return;

    for (const part of schema.allOf ?? []) {
      visit(location, part, required, parents);
    }
    for (const key of ['oneOf', 'anyOf']) {
      schema[key]?.forEach((option, index) =>
        visit(`${location}<${key} ${index + 1}>`, option, false, parents),
      );
    }
    for (const [name, property] of Object.entries(schema.properties ?? {})) {
      visit(
        `${location}.${name}`,
        property,
        schema.required?.includes(name),
        parents,
      );
    }
    if (schema.items) visit(`${location}[]`, schema.items, false, parents);
    if (typeof schema.additionalProperties === 'object') {
      visit(`${location}.*`, schema.additionalProperties, false, parents);
    }
  };

  for (const node of operation.parameters ?? []) {
    const parameter = resolveRef(spec, node);
    visit(
      `${parameter.in}.${parameter.name}`,
      parameter.schema,
      parameter.required,
      [],
    );
  }
  const visitContent = (location, node) => {
    const content = Object.entries(resolveRef(spec, node).content ?? {});
    for (const [type, { schema }] of content) {
      const suffix = type === 'application/json' ? '' : ` (${type})`;
      visit(`${location}${suffix}`, schema, false, []);
    }
  };
  if (operation.requestBody) visitContent('body', operation.requestBody);
  for (const [status, response] of Object.entries(operation.responses ?? {})) {
    visitContent(`resposta ${status}`, response);
  }
  return fields;
}

const describeField = ({ type, format, required, enum: values }) =>
  [
    format ? `${type}/${format}` : type,
    required && 'obrigatório',
    values && `enum: ${values.join(', ')}`,
  ]
    .filter(Boolean)
    .join('; ');

function diffFields(before, after) {
  const changes = [];
  // With a whole object added or removed, its children say nothing new.
  const isInside = (location, parents) =>
    parents.some(
      (parent) =>
        location.startsWith(parent) &&
        /^[.[<]/.test(location.slice(parent.length)),
    );

  const added = [];
  for (const [location, field] of after) {
    if (before.has(location) || isInside(location, added)) continue;
    added.push(location);
    changes.push(
      `campo novo ${code(location)} (${code(describeField(field))})`,
    );
  }
  const removed = [];
  for (const location of before.keys()) {
    if (after.has(location) || isInside(location, removed)) continue;
    removed.push(location);
    changes.push(`campo removido ${code(location)}`);
  }

  for (const [location, old] of before) {
    const now = after.get(location);
    if (!now) continue;
    const details = [];
    const compare = (label, a, b) => {
      if (a !== b)
        details.push(`${label} ${code(a || '-')} → ${code(b || '-')}`);
    };
    compare('tipo', old.type, now.type);
    compare('formato', old.format, now.format);
    compare('limites', old.limits, now.limits);
    const flag = (key, on, off) => {
      if (old[key] !== now[key]) details.push(now[key] ? on : off);
    };
    flag('required', 'passou a obrigatório', 'deixou de ser obrigatório');
    flag('nullable', 'passou a aceitar null', 'deixou de aceitar null');
    flag('deprecated', 'foi depreciado', 'deixou de ser depreciado');
    if (old.enum && !now.enum) details.push('deixou de ter enum');
    else {
      const values = (now.enum ?? []).filter((v) => !old.enum?.includes(v));
      const gone = (old.enum ?? []).filter((v) => !now.enum.includes(v));
      if (values.length) details.push(`enum + ${values.map(code).join(', ')}`);
      if (gone.length) details.push(`enum − ${gone.map(code).join(', ')}`);
    }
    if (details.length)
      changes.push(`${code(location)}: ${details.join('; ')}`);
  }
  return changes;
}

/** Raw paths are compared here: a trailing-slash variant has its own body. */
export function diffSpecs(before, after) {
  const index = (spec) =>
    new Map(
      [...operationsOf(spec)].map(({ path, method, operation }) => [
        `${method} ${path.replace(/\{[^}]*\}/g, '{}')}`,
        {
          name: `${method.toUpperCase()} ${stripPrefix(path)}`,
          operation,
        },
      ]),
    );
  const old = index(before);
  const now = index(after);

  const added = [...now].filter(([key]) => !old.has(key)).map(([, op]) => op);
  const removed = [...old].filter(([key]) => !now.has(key)).map(([, op]) => op);

  const operationsByChange = new Map();
  for (const [key, { name, operation }] of now) {
    const previous = old.get(key)?.operation;
    if (!previous) continue;
    const changes = diffFields(
      flattenOperation(before, previous),
      flattenOperation(after, operation),
    );
    if (Boolean(previous.deprecated) !== Boolean(operation.deprecated)) {
      changes.unshift(
        operation.deprecated
          ? 'operação depreciada'
          : 'operação deixou de ser depreciada',
      );
    }
    for (const change of changes) {
      const names = operationsByChange.get(change) ?? [];
      operationsByChange.set(change, [...names, name]);
    }
  }

  const changed = new Map();
  const shared = [];
  for (const [change, names] of operationsByChange) {
    if (names.length > SHARED_CHANGE_THRESHOLD) {
      shared.push({ change, names });
      continue;
    }
    for (const name of names) {
      changed.set(name, [...(changed.get(name) ?? []), change]);
    }
  }
  return { added, removed, changed, shared };
}

// --------------------------------------------------------------- coverage

const parseSource = (name, source) =>
  ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true);

function visitNodes(node, visitor) {
  visitor(node);
  ts.forEachChild(node, (child) => visitNodes(child, visitor));
}

/**
 * Rows [name, call, verb, url, body?] of the requests table. Rows are found by
 * shape, anywhere in the file, so the table can grow or be split freely.
 */
export function readRequestsTable(source) {
  const rows = [];
  const unreadable = [];
  visitNodes(parseSource('requests.ts', source), (node) => {
    if (!ts.isArrayLiteralExpression(node)) return;
    const [name, call, verb, url] = node.elements;
    if (!name || !call) return;
    const isFunction =
      ts.isArrowFunction(call) || ts.isFunctionExpression(call);
    if (!ts.isStringLiteralLike(name) || !isFunction) return;
    if (
      !verb ||
      !url ||
      !ts.isStringLiteralLike(verb) ||
      !ts.isStringLiteralLike(url) ||
      !HTTP_VERBS.has(verb.text)
    ) {
      unreadable.push(name.text);
      return;
    }
    const literals = new Set();
    visitNodes(call, (child) => {
      if (ts.isStringLiteralLike(child) || ts.isNumericLiteral(child)) {
        literals.add(child.text);
      }
    });
    rows.push({ name: name.text, verb: verb.text, url: url.text, literals });
  });
  return { rows, unreadable };
}

/** Documented route that serves a URL; the most literal one wins. */
function findRoute(routes, { url, literals }) {
  const segments = trimSlash(url.split('?')[0]).split('/');
  let best = null;
  for (const route of routes) {
    const parts = route.split('/');
    if (parts.length !== segments.length) continue;
    let score = 0;
    const matches = parts.every((part, index) => {
      const segment = segments[index];
      if (part === segment) {
        score += 1;
        return true;
      }
      // A plain word is only an id if the call passed it as an argument;
      // otherwise it is an endpoint that the documentation does not have.
      return (
        /^\{.*\}$/.test(part) &&
        (!/^[a-z]+$/i.test(segment) || literals.has(segment))
      );
    });
    if (matches && (!best || score > best.score)) best = { route, score };
  }
  return best?.route ?? null;
}

export function computeCoverage(spec, rows) {
  const operations = [...uniqueOperations(spec).values()];
  const byRoute = Map.groupBy(operations, ({ key }) =>
    key.slice(key.indexOf(' ') + 1),
  );
  const covered = new Set();
  const divergent = [];
  const undocumented = [];

  const pending = [];
  for (const row of rows) {
    const route = findRoute([...byRoute.keys()], row);
    if (route === null) {
      undocumented.push(row);
      continue;
    }
    const exact = byRoute.get(route).find(({ verb }) => verb === row.verb);
    if (exact) covered.add(exact.key);
    else pending.push({ row, documented: byRoute.get(route) });
  }
  // Same path, different verb: counts as covered when only one write operation
  // is left for it to be, and is always listed.
  for (const { row, documented } of pending) {
    const candidates = documented.filter(
      ({ key, verb }) => verb !== 'GET' && !covered.has(key),
    );
    const isMatch = row.verb !== 'GET' && candidates.length === 1;
    if (isMatch) covered.add(candidates[0].key);
    divergent.push({
      ...row,
      documented: isMatch
        ? [candidates[0].verb]
        : documented.map(({ verb }) => verb),
      isCounted: isMatch,
    });
  }

  const areas = new Map();
  for (const { key, operation } of operations) {
    const name = operation.tags?.[0] ?? 'Sem área';
    const area = areas.get(name) ?? { covered: 0, total: 0 };
    area.total += 1;
    if (covered.has(key)) area.covered += 1;
    areas.set(name, area);
  }
  return {
    areas,
    covered: covered.size,
    total: operations.length,
    divergent,
    undocumented,
  };
}

// --------------------------------------------------------------- webhooks

/** Values of the enums named *Webhook. */
export function readWebhookEnums(sources) {
  const events = new Set();
  for (const source of sources) {
    visitNodes(parseSource('enum.ts', source), (node) => {
      if (!ts.isEnumDeclaration(node) || !/Webhook/.test(node.name.text))
        return;
      for (const { initializer } of node.members) {
        if (initializer && ts.isStringLiteralLike(initializer)) {
          events.add(initializer.text);
        }
      }
    });
  }
  return events;
}

/** Events accepted when creating a webhook, or null if no longer found. */
export function documentedEvents(spec) {
  const create = spec.paths['/v3/webhooks']?.post;
  if (!create) return null;
  return flattenOperation(spec, create).get('body.events[]')?.enum ?? null;
}

// ----------------------------------------------------------------- report

const list = (items) => items.map((item) => `- ${item}`).join('\n');

function renderChanges(before, after) {
  if (!before) return ['Primeira versão da spec: não há com o que comparar.'];
  const { added, removed, changed, shared } = diffSpecs(before, after);
  const operation = ({ name, operation: { tags, summary } }) =>
    `${code(name)} ${text(tags?.[0] ?? '')}: ${text(summary ?? '')}`;

  const sections = [];
  if (added.length) {
    sections.push(
      `### Operações novas (${added.length})`,
      list(added.map(operation)),
    );
  }
  if (removed.length) {
    sections.push(
      `### Operações removidas (${removed.length})`,
      list(removed.map(operation)),
    );
  }
  if (shared.length) {
    sections.push(
      `### Alterações comuns a várias operações (${shared.length})`,
      list(
        shared.map(
          ({ change, names }) =>
            `${change}, em ${names.length} operações, como ${code(names[0])}`,
        ),
      ),
    );
  }
  if (changed.size) {
    sections.push(`### Operações alteradas (${changed.size})`);
    for (const [name, changes] of changed) {
      sections.push(`**${code(name)}**`, list(changes));
    }
  }
  return sections.length
    ? sections
    : ['Sem mudança em operações, campos ou enums (só textos ou metadados).'];
}

function renderCoverage(coverage, unreadable) {
  const percent = (part, total) => `${Math.round((100 * part) / total)}%`;
  const rows = [...coverage.areas]
    .sort(
      ([a, x], [b, y]) =>
        y.covered / y.total - x.covered / x.total ||
        a.localeCompare(b, 'pt-BR'),
    )
    .map(
      ([name, { covered, total }]) =>
        `| ${text(name)} | ${covered}/${total} | ${percent(covered, total)} |`,
    );
  const sections = [
    `## Cobertura do SDK: ${coverage.covered}/${coverage.total} ` +
      `(${percent(coverage.covered, coverage.total)})`,
    ['| Área | Operações | Cobertura |', '| :-- | --: | --: |', ...rows].join(
      '\n',
    ),
    `### Verbos divergentes (${coverage.divergent.length})`,
    coverage.divergent.length
      ? list(
          coverage.divergent.map(
            ({ name, verb, url, documented, isCounted }) =>
              `${code(name)} usa ${code(`${verb} ${url}`)}; a documentação ` +
              `diz ${documented.map(code).join(', ')}` +
              (isCounted ? '' : ' (não conta como coberta)'),
          ),
        )
      : 'Nenhum.',
  ];
  if (coverage.undocumented.length) {
    sections.push(
      `### Chamadas do SDK fora da documentação (${coverage.undocumented.length})`,
      list(
        coverage.undocumented.map(
          ({ name, verb, url }) => `${code(name)}: ${code(`${verb} ${url}`)}`,
        ),
      ),
    );
  }
  if (unreadable.length) {
    sections.push(
      `### Linhas da tabela de testes não interpretadas (${unreadable.length})`,
      'Verbo e URL precisam ser literais. Estas não entraram na cobertura:',
      list(unreadable.map(code)),
    );
  }
  return sections;
}

function renderWebhooks(documented, sdk) {
  if (!documented) {
    return [
      '## Eventos de webhook',
      'A lista de eventos não foi encontrada na spec: a documentação de ' +
        '`POST /webhooks` mudou de formato.',
    ];
  }
  const missing = documented.filter((event) => !sdk.has(event));
  const extra = [...sdk].filter((event) => !documented.includes(event)).sort();
  return [
    `## Eventos de webhook: ${documented.length - missing.length}/${
      documented.length
    }`,
    `### Faltam no SDK (${missing.length})`,
    missing.length ? list(missing.map(code)) : 'Nenhum.',
    `### Sobram no SDK (${extra.length})`,
    extra.length ? list(extra.map(code)) : 'Nenhum.',
  ];
}

export function buildReport({ before, after, requestsSource, enumSources }) {
  const { rows, unreadable } = readRequestsTable(requestsSource);
  if (rows.length === 0) throw new Error('No row found in the requests table');

  const conflicts = Object.entries(after['x-schema-conflicts'] ?? {});
  return `${[
    '# Spec da API do Asaas',
    '## Mudanças desde a versão commitada',
    ...renderChanges(before, after),
    ...(conflicts.length
      ? [
          `## Schemas em conflito (${conflicts.length})`,
          'Páginas diferentes definem o mesmo nome com estruturas diferentes. ' +
            'A spec usa a primeira; as demais estão em `x-schema-conflicts`.',
          list(
            conflicts.map(
              ([name, variants]) =>
                `${code(name)}: ` +
                variants.map(({ pages }) => code(pages[0])).join(' × '),
            ),
          ),
        ]
      : []),
    ...renderCoverage(computeCoverage(after, rows), unreadable),
    ...renderWebhooks(documentedEvents(after), readWebhookEnums(enumSources)),
  ].join('\n\n')}\n`;
}

/** Cuts at a line break, to fit the size limit of a pull request body. */
export function truncate(markdown, maxLength) {
  if (markdown.length <= maxLength) return markdown;
  const note =
    '\n\n_Relatório cortado por tamanho. Completo: `pnpm spec:report`, ou o ' +
    'resumo da execução do workflow._\n';
  const cut = markdown.slice(0, maxLength - note.length);
  return cut.slice(0, cut.lastIndexOf('\n')) + note;
}

function readCommittedSpec(ref) {
  const git = (...args) =>
    execFileSync('git', args, { encoding: 'utf8', maxBuffer: 2 ** 28 });
  // Fails on an unknown ref instead of reporting a "first version".
  git('rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`);
  if (!git('ls-tree', '--name-only', ref, '--', SPEC_PATH)) return null;
  return JSON.parse(git('show', `${ref}:${SPEC_PATH}`));
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const { values } = parseArgs({
    options: {
      'base-ref': { type: 'string', default: 'HEAD' },
      output: { type: 'string' },
      'max-length': { type: 'string' },
    },
  });
  try {
    const after = await readSpec(SPEC_PATH);
    if (!after) throw new Error(`${SPEC_PATH} not found; run spec:sync first`);
    const enumFiles = (await readdir(ENUMS_DIR, { recursive: true })).filter(
      (file) => file.endsWith('.ts'),
    );
    const report = buildReport({
      before: readCommittedSpec(values['base-ref']),
      after,
      requestsSource: await readFile(REQUESTS_TABLE, 'utf8'),
      enumSources: await Promise.all(
        enumFiles.map((file) => readFile(join(ENUMS_DIR, file), 'utf8')),
      ),
    });
    const output = truncate(report, Number(values['max-length'] ?? Infinity));
    if (values.output) await writeFile(values.output, output);
    else process.stdout.write(output);
  } catch (error) {
    console.error(`spec:report failed: ${error.message}`);
    process.exitCode = 1;
  }
}
