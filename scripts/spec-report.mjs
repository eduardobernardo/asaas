#!/usr/bin/env node
// Markdown report about spec/asaas-openapi.json: what changed since the
// committed version and how much of the API the SDK covers. Text coming from
// the documentation is untrusted, so it is always escaped (see `text`/`code`).
import { execFileSync } from 'node:child_process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { operationsOf, readSpec, SPEC_PATH } from './spec-sync.mjs';

const REQUESTS_TABLE = 'src/tests/requests.test.ts';
const ENUMS_DIR = 'src/enums';
const HTTP_VERBS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);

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

const getRef = (spec, ref) =>
  ref
    .slice(2)
    .split('/')
    .reduce((parent, key) => parent?.[key], spec);

function followRef(spec, node) {
  const seen = new Set();
  while (node?.$ref?.startsWith('#/') && !seen.has(node.$ref)) {
    seen.add(node.$ref);
    node = getRef(spec, node.$ref);
  }
  return node;
}

/** Expands local $refs with cycle protection so schema renames produce no diff. */
function dereference(spec, node, seen = new Set()) {
  if (Array.isArray(node)) {
    return node.map((item) => dereference(spec, item, seen));
  }
  if (!node || typeof node !== 'object') return node;
  if (typeof node.$ref === 'string' && node.$ref.startsWith('#/')) {
    if (seen.has(node.$ref)) return { $cycle: true };
    const target = getRef(spec, node.$ref);
    if (target === undefined) return node;
    const next = new Set(seen);
    next.add(node.$ref);
    return dereference(spec, target, next);
  }
  return Object.fromEntries(
    Object.entries(node).map(([key, value]) => [
      key,
      dereference(spec, value, seen),
    ]),
  );
}

// ------------------------------------------------------------------- diff

/** Compares operations by normalized dereferenced definition and webhook events. */
export function diffSpecs(before, after) {
  const index = (spec) =>
    new Map(
      [...operationsOf(spec)].map(({ path, method, operation }) => [
        `${method} ${path.replace(/\{[^}]*\}/g, '{}')}`,
        { name: `${method.toUpperCase()} ${stripPrefix(path)}`, operation },
      ]),
    );
  const old = index(before);
  const now = index(after);
  const added = [];
  const removed = [];
  const changed = [];

  for (const [key, entry] of old) {
    if (!now.has(key)) removed.push(entry);
  }
  for (const [key, entry] of now) {
    const prev = old.get(key);
    if (!prev) {
      added.push(entry);
    } else if (
      JSON.stringify(dereference(before, prev.operation)) !==
      JSON.stringify(dereference(after, entry.operation))
    ) {
      changed.push(entry);
    }
  }

  const prevEvents = documentedEvents(before);
  const nextEvents = documentedEvents(after);
  const webhookEvents =
    prevEvents && nextEvents
      ? {
          added: nextEvents.filter((event) => !prevEvents.includes(event)),
          removed: prevEvents.filter((event) => !nextEvents.includes(event)),
        }
      : null;

  return { added, removed, changed, webhookEvents };
}

// --------------------------------------------------------------- coverage

const parseString = (token) =>
  token?.match(/^(['"])((?:\\.|(?!\1)[^\\])*)\1$/)?.[2] ?? null;

function splitTuple(source, start) {
  const parts = [];
  let depth = 0;
  let from = start;
  let quote = null;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = null;
    } else if (ch === "'" || ch === '"') {
      quote = ch;
    } else if ('({['.includes(ch)) {
      depth++;
    } else if (')}]'.includes(ch)) {
      if (depth === 0) {
        parts.push(source.slice(from, i).trim());
        return parts;
      }
      depth--;
    } else if (ch === ',' && depth === 0) {
      parts.push(source.slice(from, i).trim());
      from = i + 1;
    }
  }
  return null;
}

/**
 * Rows [name, call, verb, url, body?] of the requests table. Rows are found by
 * shape, anywhere in the file, so the table can grow or be split freely.
 */
export function readRequestsTable(source) {
  const rows = [];
  const unreadable = [];
  const startRe = /\[\s*(?=['"])/g;
  let match;
  while ((match = startRe.exec(source))) {
    const parts = splitTuple(source, match.index + 1);
    if (!parts || parts.length < 2) continue;
    const name = parseString(parts[0]);
    const call = parts[1];
    if (!name || !/^(?:\([^)]*\)\s*=>|function\b)/.test(call)) continue;
    const verb = parseString(parts[2]);
    const url = parseString(parts[3]);
    if (!verb || !url || !HTTP_VERBS.has(verb)) {
      unreadable.push(name);
      continue;
    }
    const literals = new Set(
      [...call.matchAll(/(['"])([^'"]*)\1|\b(\d+)\b/g)].map(
        (m) => m[2] ?? m[3],
      ),
    );
    rows.push({ name, verb, url, literals });
  }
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
  const byRoute = new Map();
  for (const op of operations) {
    const route = op.key.slice(op.key.indexOf(' ') + 1);
    let list = byRoute.get(route);
    if (!list) byRoute.set(route, (list = []));
    list.push(op);
  }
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

/** Values of the *Webhook enums configurable through POST /v3/webhooks. */
export function readWebhookEnums(sources) {
  const events = new Set();
  for (const source of sources) {
    for (const match of source.matchAll(
      /export\s+enum\s+(\w*Webhook\w*)\s*\{([^}]*)\}/g,
    )) {
      // Enabled only in the Asaas dashboard, not accepted by POST /v3/webhooks.
      if (match[1] === 'PixCreditWebhook') continue;
      const body = match[2].replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
      for (const value of body.matchAll(/=\s*(['"])([^'"]+)\1/g)) {
        events.add(value[2]);
      }
    }
  }
  return events;
}

/** Events accepted when creating a webhook, or null if no longer found. */
export function documentedEvents(spec) {
  const create = spec?.paths?.['/v3/webhooks']?.post;
  if (!create) return null;
  const body = followRef(spec, create.requestBody);
  const schema = followRef(spec, body?.content?.['application/json']?.schema);
  const events = followRef(spec, schema?.properties?.events);
  return events?.items?.enum ?? events?.enum ?? null;
}

// ----------------------------------------------------------------- report

const list = (items) => items.map((item) => `- ${item}`).join('\n');

function renderChanges(before, after) {
  if (!before) return ['Primeira versão da spec: não há com o que comparar.'];
  const { added, removed, changed, webhookEvents } = diffSpecs(before, after);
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
  if (changed.length) {
    sections.push(
      `### Operações alteradas (${changed.length})`,
      list(changed.map(operation)),
    );
  }
  if (webhookEvents?.added.length || webhookEvents?.removed.length) {
    const lines = [];
    if (webhookEvents.added.length) {
      lines.push(`Adicionados: ${webhookEvents.added.map(code).join(', ')}`);
    }
    if (webhookEvents.removed.length) {
      lines.push(`Removidos: ${webhookEvents.removed.map(code).join(', ')}`);
    }
    sections.push('### Eventos de webhook alterados', list(lines));
  }
  return sections.length ? sections : ['Sem mudança em operações ou eventos.'];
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

  return `${[
    '# Spec da API do Asaas',
    '## Mudanças desde a versão commitada',
    ...renderChanges(before, after),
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
  if (maxLength <= note.length) return note.trimStart().slice(0, maxLength);
  const limit = maxLength - note.length;
  const cut = markdown.slice(0, limit);
  const nl = cut.lastIndexOf('\n');
  return (nl >= 0 ? cut.slice(0, nl) : cut) + note;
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
      'truncated-output': { type: 'string' },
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
    const maxLength = Number(values['max-length'] ?? Infinity);
    if (values['truncated-output']) {
      await writeFile(values['truncated-output'], truncate(report, maxLength));
    }
    const output = values['truncated-output']
      ? report
      : truncate(report, maxLength);
    if (values.output) await writeFile(values.output, output);
    else process.stdout.write(output);
  } catch (error) {
    console.error(`spec:report failed: ${error.message}`);
    process.exitCode = 1;
  }
}
