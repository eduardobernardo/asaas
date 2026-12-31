import fs from 'fs';
import path from 'path';
import * as enums from '../enums';
import { parseWebhookPayload } from '../index';

const spec = JSON.parse(
  fs.readFileSync(
    path.resolve(__dirname, '../../spec/asaas-openapi.json'),
    'utf8',
  ),
);
const ref: string =
  spec.paths['/v3/webhooks'].post.requestBody.content['application/json'].schema
    .$ref;
const schema = ref
  .replace(/^#\//, '')
  .split('/')
  .reduce((acc, key) => acc[key], spec);
const API_EVENTS: string[] = schema.properties.events.items.enum;

const { PixCreditWebhook, ...configurable } = enums;
const valuesOf = (list: object[]) => [
  ...new Set(list.flatMap((item) => Object.values(item))),
];

describe('webhook events', () => {
  test('match the events accepted by the API', () => {
    expect(valuesOf(Object.values(configurable)).sort()).toEqual(
      [...API_EVENTS].sort(),
    );
  });

  test.each([...API_EVENTS, ...valuesOf([PixCreditWebhook])])(
    'parses %s',
    (event) => {
      const payload = { event };
      expect(parseWebhookPayload(payload)).toBe(payload);
    },
  );

  test.each([
    'SOMETHING_ELSE',
    'PIX_UNKNOWN',
    '',
    'PAYMENT_FAKE',
    'PAYMENT_',
    'TRANSFER_UNKNOWN',
  ])('ignores "%s"', (event) => {
    expect(parseWebhookPayload({ event })).toBeNull();
  });

  test.each([null, undefined, {}, { event: 123 }])(
    'ignores malformed payload %p',
    (payload) => {
      expect(
        parseWebhookPayload(payload as unknown as { event: string }),
      ).toBeNull();
    },
  );
});
