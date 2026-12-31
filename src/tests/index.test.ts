// Preferência no import do index pra garantir que tudo relevante está sendo exportado
import { AsaasClient, parseWebhookPayload } from '../index';

import webhookPaymentJSON from './fixtures/webhook_payment.json';
import invalidWebhookJSON from './fixtures/invalid_webhook.json';

describe('AsaasClient', () => {
  test('constructor should initialize correctly in Sandbox mode', () => {
    const apiKey = 'my-api-key';
    const options = { sandbox: true };
    const client = new AsaasClient(apiKey, options);

    expect(client.customers).toBeDefined();
    expect(client.payments).toBeDefined();
    expect(client.installments).toBeDefined();
    expect(client.subscriptions).toBeDefined();
    expect(client.webhooks).toBeDefined();
    expect(client.pixTransactions).toBeDefined();
    expect(client.pixQrCodes).toBeDefined();
    expect(client.invoices).toBeDefined();
    expect(client.bill).toBeDefined();
    expect(client.transfers).toBeDefined();
    expect(client.myAccount).toBeDefined();
    expect(client.accounts).toBeDefined();
  });

  test.each([
    [{}, 'https://api.asaas.com/v3'],
    [{ sandbox: true }, 'https://api-sandbox.asaas.com/v3'],
    [
      { sandbox: true, sandboxUrl: 'https://sandbox.asaas.com/api/v3' },
      'https://sandbox.asaas.com/api/v3',
    ],
  ])('should resolve the base URL for %j', (options, url) => {
    expect(new AsaasClient('my-api-key').getUrl(options)).toBe(url);
  });
});

describe('Webhooks', () => {
  test('should parse payment webhook correctly', () => {
    const parsed = parseWebhookPayload({ ...webhookPaymentJSON });
    expect(parsed).not.toBeNull();

    // typescript infer on payment attribute
    expect(
      parsed && 'payment' in parsed ? parsed.payment.id : null,
    ).not.toBeNull();

    // typescript infer on invoice attribute
    expect(parsed && 'invoice' in parsed ? parsed.invoice.id : null).toBeNull();
  });

  test('parse of unmapped webhook should return null', () => {
    const parsed = parseWebhookPayload({ ...invalidWebhookJSON });
    expect(parsed).toBeNull();
  });
});
