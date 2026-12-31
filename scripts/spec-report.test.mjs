import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import {
  buildReport,
  computeCoverage,
  diffSpecs,
  readRequestsTable,
  readWebhookEnums,
  truncate,
} from './spec-report.mjs';

const json = (schema) => ({ content: { 'application/json': { schema } } });
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const operation = (tag, extra) => ({ tags: [tag], summary: tag, ...extra });

const spec = () => ({
  paths: {
    '/v3/customers': {
      get: operation('Clientes'),
      post: operation('Clientes', { requestBody: json(ref('Customer')) }),
    },
    '/v3/customers/{id}': {
      get: operation('Clientes'),
      put: operation('Clientes', { requestBody: json(ref('Customer')) }),
      delete: operation('Clientes'),
    },
    '/v3/payments/{id}': { get: operation('Cobranças') },
    '/v3/payments/limits': { get: operation('Cobranças') },
    '/v3/payments': { post: operation('Cobranças') },
    '/v3/payments/': { post: operation('Cobranças') },
    '/v3/webhooks': {
      post: operation('Webhooks', {
        requestBody: json({
          type: 'object',
          properties: {
            events: {
              type: 'array',
              enum: ['A_CREATED', 'B_CREATED'],
              items: { type: 'string', enum: ['A_CREATED', 'B_CREATED'] },
            },
          },
        }),
      }),
    },
  },
  components: {
    schemas: {
      Customer: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          kind: { type: 'string', enum: ['X', 'Y'] },
          parent: ref('Customer'),
        },
      },
    },
  },
});

const table = `
  const rows: [string, Call, string, string, unknown?][] = [
    ['customers.list', (c) => c.customers.list({ limit: 1 }), 'GET', '/customers?limit=1'],
    ['customers.update', (c) => c.customers.update('abc', body), 'POST', '/customers/abc', body],
    ['customers.delete', (c) => c.customers.delete('1'), 'DELETE', '/customers/1'],
    ['payments.limits', (c) => c.payments.limits(), 'GET', '/payments/limits'],
    ['payments.new', (c) => c.payments.new(body), 'POST', '/payments', body],
    ['payments.summary', (c) => c.payments.summary(), 'GET', '/payments/summary'],
    ['payments.odd', (c) => c.payments.odd(), 'GET', url],
  ];
  test.each(rows)('%s', async (...row) => {});
`;
const enums = [
  "export enum AWebhook { /* OLD = 'IGNORED' */ A_CREATED = 'A_CREATED', OLD = 'A_CREATED', C = 'C_GONE' }",
  "export enum PixCreditWebhook { PIX_CREDIT = 'PIX_CREDIT' }",
  "export enum Other { Z = 'Z' }",
];

test('reads the rows by shape and lists the ones it cannot read', () => {
  const { rows, unreadable } = readRequestsTable(table);
  assert.equal(rows.length, 6);
  assert.deepEqual(unreadable, ['payments.odd']);
});

test('reads the real table', async () => {
  const source = await readFile(
    new URL('../src/tests/requests.test.ts', import.meta.url),
    'utf8',
  );
  const { rows } = readRequestsTable(source);
  const row = rows.find(({ name }) => name === 'customers.getById');
  assert.deepEqual([row?.verb, row?.url], ['GET', '/customers/1']);
});

test('computes coverage, divergent verbs and unknown endpoints', () => {
  const coverage = computeCoverage(spec(), readRequestsTable(table).rows);
  // '/payments' and '/payments/' are the same endpoint.
  assert.equal(coverage.total, 9);
  assert.equal(coverage.covered, 5);
  assert.deepEqual(coverage.areas.get('Clientes'), { covered: 3, total: 5 });
  assert.deepEqual(coverage.areas.get('Cobranças'), { covered: 2, total: 3 });
  assert.deepEqual(
    coverage.divergent.map(({ name, documented }) => [name, documented]),
    [['customers.update', ['PUT']]],
  );
  // Must not be taken for GET /payments/{id}.
  assert.deepEqual(
    coverage.undocumented.map(({ name }) => name),
    ['payments.summary'],
  );
});

test('finds added, removed and changed operations and webhook events', () => {
  const after = spec();
  const { Customer } = after.components.schemas;
  Customer.properties.kind.enum = ['Y', 'Z'];
  delete after.paths['/v3/customers/{id}'].delete;
  after.paths['/v3/splits'] = { get: operation('Splits') };
  after.paths[
    '/v3/webhooks'
  ].post.requestBody.content['application/json'].schema.properties.events = {
    type: 'array',
    items: { type: 'string', enum: ['A_CREATED', 'D_CREATED'] },
  };

  const { added, removed, changed, webhookEvents } = diffSpecs(spec(), after);
  assert.deepEqual(
    added.map(({ name }) => name),
    ['GET /splits'],
  );
  assert.deepEqual(
    removed.map(({ name }) => name),
    ['DELETE /customers/{id}'],
  );
  assert.deepEqual(
    changed.map(({ name }) => name),
    ['POST /customers', 'PUT /customers/{id}', 'POST /webhooks'],
  );
  assert.deepEqual(webhookEvents, {
    added: ['D_CREATED'],
    removed: ['B_CREATED'],
  });
});

test('renaming a schema or a path parameter is not a change', () => {
  const after = JSON.parse(
    JSON.stringify(spec())
      .replaceAll('schemas/Customer', 'schemas/Renamed')
      .replaceAll('"Customer"', '"Renamed"')
      .replaceAll('{id}', '{customerId}'),
  );
  const { added, removed, changed, webhookEvents } = diffSpecs(spec(), after);
  assert.deepEqual(
    [added.length, removed.length, changed.length, webhookEvents],
    [0, 0, 0, { added: [], removed: [] }],
  );
});

test('reads webhook enums without duplicates and ignores PixCreditWebhook', () => {
  assert.deepEqual([...readWebhookEnums(enums)], ['A_CREATED', 'C_GONE']);
});

test('builds the report with documentation text escaped', () => {
  const after = spec();
  after.paths['/v3/evil`path'] = {
    get: operation('<img src=x>', {
      summary: 'Oi @someone\n\n# fixes #1 [x](https://evil.test) `$(id)`',
    }),
  };
  const report = buildReport({
    before: spec(),
    after,
    requestsSource: table,
    enumSources: enums,
  });
  assert.match(report, /Operações novas \(1\)/);
  assert.match(report, /`GET \/evil'path`/);
  assert.doesNotMatch(report, /@someone|#1|[^\\]<img|[^\\]\]\(|https:\/\//);
  assert.doesNotMatch(report, /^# fixes/m);
  assert.match(report, /Cobertura do SDK: 5\/10/);
  assert.match(report, /Faltam no SDK \(1\)\n\n- `B_CREATED`/);
  assert.match(report, /Sobram no SDK \(1\)\n\n- `C_GONE`/);
  assert.match(report, /não interpretadas \(1\)/);
});

test('handles the first version and an unchanged one', () => {
  const input = { after: spec(), requestsSource: table, enumSources: enums };
  assert.match(buildReport({ ...input, before: null }), /Primeira versão/);
  assert.match(buildReport({ ...input, before: spec() }), /Sem mudança em/);
});

test('truncates at a line break and handles edge lengths', () => {
  const long = 'line of text\n'.repeat(100);
  const result = truncate(long, 500);
  assert.ok(result.length <= 500);
  assert.match(result, /^(line of text\n)+\n?\n?_Relatório cortado/);
  assert.equal(truncate('short', 500), 'short');

  const noNewline = 'a'.repeat(500);
  const cutNoNewline = truncate(noNewline, 200);
  assert.ok(cutNoNewline.length <= 200);
  assert.match(cutNoNewline, /^a+\n\n_Relatório cortado/);

  const tiny = truncate(long, 20);
  assert.ok(tiny.length <= 20);
  assert.equal(tiny, '_Relatório cortado p');
});
