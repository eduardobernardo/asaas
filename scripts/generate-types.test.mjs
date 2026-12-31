import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { generateTypes, TYPES_PATH } from './generate-types.mjs';
import { readSpec, SPEC_PATH } from './spec-sync.mjs';

const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const json = (name) => ({
  content: { 'application/json': { schema: ref(name) } },
});

const spec = {
  openapi: '3.0.1',
  info: { title: 'Asaas', version: '3.0.0' },
  paths: {
    '/v3/bills/': {
      get: {
        parameters: [
          { in: 'query', name: 'dueDate[ge]', schema: { type: 'string' } },
          { in: 'path', name: 'id', required: true, schema: {} },
        ],
        responses: { 200: json('Out') },
      },
      post: { requestBody: json('In'), responses: { 200: json('Out') } },
    },
  },
  components: {
    schemas: {
      In: {
        type: 'object',
        required: ['date'],
        properties: {
          date: { type: 'string', format: 'date' },
          file: { type: 'string', format: 'binary' },
          list: {
            type: 'array',
            enum: ['A', 'B'],
            items: { type: 'string', enum: ['A', 'B'] },
          },
          note: { type: 'string', 'x-null-example': true },
          shared: ref('Shared'),
        },
      },
      Out: {
        type: 'object',
        properties: {
          date: { type: 'string', format: 'date' },
          list: {
            type: 'array',
            items: { type: 'string', 'x-null-example': true },
          },
          note: { type: 'string', 'x-null-example': true },
          shared: ref('Shared'),
        },
      },
      Shared: {
        type: 'object',
        properties: {
          day: { type: 'string', format: 'date', 'x-null-example': true },
        },
      },
    },
  },
};

test('separates what is sent from what is received', async () => {
  const types = (await generateTypes(spec)).replace(/\/\*\*[\s\S]*?\*\//g, '');
  const body = (name) =>
    types
      .match(new RegExp(`${name}: \\{([\\s\\S]*?)\\n        \\}`))[1]
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

  assert.deepEqual(body('In'), [
    'date: AsaasDateInput;',
    'file?: IAsaasFile;',
    'list?: ("A" | "B")[];',
    'note?: string;',
    'shared?: components["schemas"]["Shared"];',
  ]);
  assert.deepEqual(body('Out'), [
    'date?: string;',
    'list?: string[];',
    'note?: string | null;',
    'shared?: components["schemas"]["Shared"];',
  ]);
  assert.deepEqual(body('Shared'), ['day?: string;']);
  assert.match(types, /"GET \/bills": \{\s*"dueDate\[ge\]"\?: string;\s*\}/);
});

test('the committed types match the committed spec', async () => {
  assert.equal(
    await generateTypes(await readSpec(SPEC_PATH)),
    await readFile(TYPES_PATH, 'utf8'),
  );
});
