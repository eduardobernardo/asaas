#!/usr/bin/env node
// Asaas does not publish a single OpenAPI document, but every reference page
// (.md) embeds the definition of its own operation. This script downloads the
// pages listed in the Portuguese section of the index and merges them into
// spec/asaas-openapi.json, sorted so that an unchanged API gives an empty diff.
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

export const SPEC_PATH = 'spec/asaas-openapi.json';
const INDEX_URL = 'https://docs.asaas.com/reference/llms.txt';
const PAGE_PREFIX = 'https://docs.asaas.com/reference/';
const SECTION = '## Referência / Reference: Asaas';

const CONCURRENCY = 8;
const MAX_ATTEMPTS = 5;
const MAX_DROP_RATIO = 0.05;

const HTTP_METHODS = new Set([
  'get',
  'put',
  'post',
  'delete',
  'patch',
  'head',
  'options',
]);

// Keys whose values are maps of arbitrary names: a schema property called
// "example" or "deprecated" must not be mistaken for documentation metadata.
const NAME_MAPS = new Set([
  'properties',
  'patternProperties',
  'schemas',
  'securitySchemes',
  'responses',
  'content',
  'headers',
]);

const byCodeUnit = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const isObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const sorted = (record) =>
  Object.fromEntries(
    Object.entries(record).sort(([a], [b]) => byCodeUnit(a, b)),
  );

// ---------------------------------------------------------------- parsing

/** Pages of the Portuguese section, in index order. */
export function parseIndex(text) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === SECTION);
  if (start === -1) throw new Error(`Index section not found: "${SECTION}"`);

  const pages = new Map();
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('## ')) break;
    const link = line.match(/^(\s*)- \[.*?\]\((https:[^)\s]+)\.md\)/);
    if (!link || !link[2].startsWith(PAGE_PREFIX)) continue;
    const slug = link[2].slice(PAGE_PREFIX.length);
    // Top-level entries are category pages, which carry no definition.
    if (!pages.has(slug)) {
      pages.set(slug, {
        slug,
        url: `${link[2]}.md`,
        isCategory: link[1] === '',
      });
    }
  }
  if (pages.size === 0) throw new Error(`Index section is empty: "${SECTION}"`);
  return [...pages.values()];
}

/** OpenAPI document embedded in a page, or null when there is none. */
export function extractDefinition(markdown) {
  const block = markdown.match(
    /^# OpenAPI definition\s*\n+```json\s*\n([\s\S]*?)\n```/m,
  );
  if (!block) return null;
  const definition = JSON.parse(block[1]);
  if (!isObject(definition.paths)) throw new Error('definition has no "paths"');
  return definition;
}

// ---------------------------------------------------------- normalization

/**
 * Set on schemas documented with `"example": null`. Asaas never uses
 * `nullable`: this is its only sign that a response field may be null.
 */
export const NULL_EXAMPLE = 'x-null-example';

/**
 * Sorts keys and unordered lists, and drops what only adds noise to the diff:
 * examples and flags explicitly set to their default (false).
 */
export function normalize(node, isNameMap = false) {
  if (Array.isArray(node)) return node.map((item) => normalize(item));
  if (!isObject(node)) return node;

  const entries = [];
  let hasNullExample = false;
  for (const key of Object.keys(node).sort(byCodeUnit)) {
    const value = node[key];
    if (isNameMap) {
      entries.push([key, normalize(value)]);
      continue;
    }
    if (
      key === 'example' &&
      value === null &&
      node.type &&
      !Object.hasOwn(node, NULL_EXAMPLE)
    ) {
      hasNullExample = true;
    }
    if (key === 'example' || key === 'examples') continue;
    if ((key === 'deprecated' || key === 'nullable') && value === false) {
      continue;
    }
    if ((key === 'enum' || key === 'required') && Array.isArray(value)) {
      const unique = new Map(value.map((item) => [JSON.stringify(item), item]));
      entries.push([
        key,
        [...unique]
          .sort(([a], [b]) => byCodeUnit(a, b))
          .map(([, item]) => item),
      ]);
      continue;
    }
    if (key === 'parameters' && Array.isArray(value)) {
      const id = (item) => `${item?.in} ${item?.name} ${item?.$ref}`;
      entries.push([
        key,
        value
          .map((item) => normalize(item))
          .sort((a, b) => byCodeUnit(id(a), id(b))),
      ]);
      continue;
    }
    entries.push([
      key,
      key === 'default' ? value : normalize(value, NAME_MAPS.has(key)),
    ]);
  }
  if (hasNullExample) {
    entries.push([NULL_EXAMPLE, true]);
    entries.sort(([a], [b]) => byCodeUnit(a, b));
  }
  // fromEntries defines own properties, so a "__proto__" key is harmless.
  return Object.fromEntries(entries);
}

// ---------------------------------------------------------------- merging

export function* operationsOf(spec) {
  for (const [path, item] of Object.entries(spec?.paths ?? {})) {
    for (const [method, operation] of Object.entries(item)) {
      if (HTTP_METHODS.has(method)) yield { path, method, operation };
    }
  }
}

const countOperations = (spec) => [...operationsOf(spec)].length;

/**
 * Merges page definitions in index order. For duplicate operations, schemas or
 * security schemes, the first definition wins.
 */
export function mergeDefinitions(documents) {
  const operations = new Map();
  const schemas = new Map();
  const securitySchemes = new Map();

  for (const { slug, definition } of documents) {
    for (const { path, method, operation } of operationsOf(definition)) {
      const id = JSON.stringify([path, method]);
      if (operations.has(id)) continue;
      // Every operation uses the same security scheme.
      const { security: _security, ...rest } = operation;
      operations.set(id, {
        path,
        method,
        operation: normalize({ ...rest, 'x-source': slug }),
      });
    }

    const { components = {} } = definition;
    for (const [name, raw] of Object.entries(
      components.securitySchemes ?? {},
    )) {
      if (!securitySchemes.has(name)) securitySchemes.set(name, normalize(raw));
    }
    for (const [name, raw] of Object.entries(components.schemas ?? {})) {
      if (!schemas.has(name)) schemas.set(name, normalize(raw));
    }
  }

  const paths = {};
  for (const { path, method, operation } of operations.values()) {
    (paths[path] ??= {})[method] = operation;
  }

  return {
    openapi: '3.0.1',
    info: { title: 'Asaas', version: '3.0.0' },
    servers: [
      { url: 'https://api.asaas.com' },
      { url: 'https://api-sandbox.asaas.com' },
    ],
    paths: Object.fromEntries(
      Object.entries(sorted(paths)).map(([path, item]) => [path, sorted(item)]),
    ),
    components: {
      schemas: sorted(Object.fromEntries(schemas)),
      securitySchemes: sorted(Object.fromEntries(securitySchemes)),
    },
  };
}

// --------------------------------------------------------------- download

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function download(url, { fetch, wait }) {
  for (let attempt = 1; ; attempt++) {
    let delay = 1000 * 2 ** (attempt - 1);
    let failure;
    let retryable = true;
    try {
      const response = await fetch(url, {
        headers: { accept: 'text/markdown, text/plain' },
        signal: AbortSignal.timeout(30_000),
      });
      if (response.ok) return await response.text();
      failure = new Error(`HTTP ${response.status}`);
      retryable = response.status === 429 || response.status >= 500;
      const retryAfter = Number(response.headers.get('retry-after'));
      if (retryable && retryAfter > 0) {
        delay = Math.min(retryAfter, 60) * 1000;
      }
    } catch (error) {
      failure = error;
    }
    if (!retryable || attempt === MAX_ATTEMPTS) throw failure;
    await wait(delay);
  }
}

async function mapWithLimit(items, limit, task) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await task(items[index]);
    }
  };
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

// ------------------------------------------------------------------- sync

/** Downloads and merges everything. Throws on any failed page or sharp drop. */
export async function buildSpec({
  previous = null,
  allowDrop = false,
  fetch = globalThis.fetch,
  wait = sleep,
  log = console.error,
} = {}) {
  const pages = parseIndex(await download(INDEX_URL, { fetch, wait }));

  const results = await mapWithLimit(pages, CONCURRENCY, async (page) => {
    try {
      const definition = extractDefinition(
        await download(page.url, { fetch, wait }),
      );
      if (!definition && !page.isCategory) {
        throw new Error('page has no OpenAPI definition');
      }
      return { slug: page.slug, definition };
    } catch (error) {
      return { slug: page.slug, error };
    }
  });

  const failed = results.filter(({ error }) => error);
  if (failed.length > 0) {
    for (const { slug, error } of failed) {
      log(`Failed page: ${slug}: ${error.message}`);
    }
    throw new Error(
      `${failed.length} of ${pages.length} pages failed; nothing was written`,
    );
  }

  const documents = results.filter(({ definition }) => definition);
  const spec = mergeDefinitions(documents);
  const total = countOperations(spec);
  const before = previous ? countOperations(previous) : 0;
  if (total === 0) throw new Error('No operation found; nothing was written');
  if (!allowDrop && total < before * (1 - MAX_DROP_RATIO)) {
    throw new Error(
      `Operations dropped from ${before} to ${total}; nothing was written. ` +
        'If the removal is real, run again with --allow-drop',
    );
  }

  log(
    `${pages.length} pages, ${total} operations, ` +
      `${Object.keys(spec.components.schemas).length} schemas`,
  );
  return spec;
}

export async function readSpec(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

export async function sync({ output = SPEC_PATH, ...options } = {}) {
  const spec = await buildSpec({
    ...options,
    previous: await readSpec(output),
  });
  await mkdir(dirname(output), { recursive: true });
  // Write and rename, so an interrupted run never leaves half a file behind.
  await writeFile(`${output}.tmp`, `${JSON.stringify(spec, null, 2)}\n`);
  await rename(`${output}.tmp`, output);
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const { values } = parseArgs({
    options: {
      output: { type: 'string' },
      'allow-drop': { type: 'boolean' },
    },
  });
  try {
    await sync({ output: values.output, allowDrop: values['allow-drop'] });
  } catch (error) {
    console.error(`spec:sync failed: ${error.message}`);
    process.exitCode = 1;
  }
}
