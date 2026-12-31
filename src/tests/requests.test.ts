import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import { inspect } from 'util';
import { AsaasClient, PhoneRechargeWebhook } from '../index';

// Servidor HTTP real no lugar de um mock do axios: o que se verifica aqui é o
// que de fato sai pela rede (verbo, URL e corpo).
let server: Server;
let baseUrl: string;
let received: { method?: string; url?: string; body: unknown };
let reply: { status: number; body: unknown };

beforeAll((done) => {
  server = createServer((req, res) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      received = {
        method: req.method,
        url: req.url,
        body: raw ? JSON.parse(raw) : undefined,
      };
      res.writeHead(reply.status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(reply.body));
    });
  });
  server.listen(0, '127.0.0.1', () => {
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    done();
  });
});

afterAll((done) => {
  server.close(done);
});

beforeEach(() => {
  reply = { status: 200, body: { id: 'ok' } };
});

const createClient = (apiKey = 'key') => new AsaasClient(apiKey, { baseUrl });

type Call = (client: AsaasClient) => Promise<unknown>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const body = { name: 'x' } as any;

const requests: [string, Call, string, string, unknown?][] = [
  ['customers.new', (c) => c.customers.new(body), 'POST', '/customers', body],
  [
    'customers.list',
    (c) => c.customers.list({ limit: 1 }),
    'GET',
    '/customers?limit=1',
  ],
  ['customers.getById', (c) => c.customers.getById('1'), 'GET', '/customers/1'],
  [
    'customers.updateById',
    (c) => c.customers.updateById('1', body),
    'POST',
    '/customers/1',
    body,
  ],
  [
    'customers.delete',
    (c) => c.customers.delete('1'),
    'DELETE',
    '/customers/1',
  ],
  [
    'customers.restore',
    (c) => c.customers.restore('1'),
    'POST',
    '/customers/1/restore',
  ],

  ['payments.new', (c) => c.payments.new(body), 'POST', '/payments', body],
  [
    'payments.list',
    (c) => c.payments.list({ limit: 1 }),
    'GET',
    '/payments?limit=1',
  ],
  ['payments.getById', (c) => c.payments.getById('1'), 'GET', '/payments/1'],
  [
    'payments.updateById',
    (c) => c.payments.updateById('1', body),
    'POST',
    '/payments/1',
    body,
  ],
  ['payments.delete', (c) => c.payments.delete('1'), 'DELETE', '/payments/1'],
  [
    'payments.restore',
    (c) => c.payments.restore('1'),
    'POST',
    '/payments/1/restore',
  ],
  [
    'payments.refund',
    (c) => c.payments.refund('1', body),
    'POST',
    '/payments/1/refund',
    body,
  ],
  [
    'payments.getIdentificationField',
    (c) => c.payments.getIdentificationField('1'),
    'GET',
    '/payments/1/identificationField',
  ],
  [
    'payments.getPixQrCode',
    (c) => c.payments.getPixQrCode('1'),
    'GET',
    '/payments/1/pixQrCode',
  ],
  [
    'payments.receiveInCash',
    (c) => c.payments.receiveInCash('1', body),
    'POST',
    '/payments/1/receiveInCash',
    body,
  ],
  [
    'payments.undoReceivedInCash',
    (c) => c.payments.undoReceivedInCash('1'),
    'POST',
    '/payments/1/undoReceivedInCash',
  ],
  ['payments.limits', (c) => c.payments.limits(), 'GET', '/payments/limits'],

  [
    'installments.list',
    (c) => c.installments.list({ limit: 1 }),
    'GET',
    '/installments?limit=1',
  ],
  [
    'installments.getById',
    (c) => c.installments.getById('1'),
    'GET',
    '/installments/1',
  ],
  [
    'installments.paymentBook',
    (c) => c.installments.paymentBook('1'),
    'GET',
    '/installments/1/paymentBook',
  ],
  [
    'installments.delete',
    (c) => c.installments.delete('1'),
    'DELETE',
    '/installments/1',
  ],
  [
    'installments.refund',
    (c) => c.installments.refund('1'),
    'POST',
    '/installments/1/refund',
  ],

  [
    'subscriptions.create',
    (c) => c.subscriptions.create(body),
    'POST',
    '/subscriptions',
    body,
  ],
  [
    'subscriptions.list',
    (c) => c.subscriptions.list({ limit: 1 }),
    'GET',
    '/subscriptions?limit=1',
  ],
  [
    'subscriptions.getById',
    (c) => c.subscriptions.getById('1'),
    'GET',
    '/subscriptions/1',
  ],
  [
    'subscriptions.getPayments',
    (c) => c.subscriptions.getPayments('1'),
    'GET',
    '/subscriptions/1/payments',
  ],
  [
    'subscriptions.updateById',
    (c) => c.subscriptions.updateById('1', body),
    'POST',
    '/subscriptions/1',
    body,
  ],
  [
    'subscriptions.delete',
    (c) => c.subscriptions.delete('1'),
    'DELETE',
    '/subscriptions/1',
  ],

  [
    'webhooks.create',
    (c) => c.webhooks.create(body),
    'POST',
    '/webhooks',
    body,
  ],
  ['webhooks.list', (c) => c.webhooks.list(), 'GET', '/webhooks'],
  ['webhooks.getById', (c) => c.webhooks.getById('1'), 'GET', '/webhooks/1'],
  [
    'webhooks.updateById',
    (c) => c.webhooks.updateById('1', body),
    'PUT',
    '/webhooks/1',
    body,
  ],
  ['webhooks.delete', (c) => c.webhooks.delete('1'), 'DELETE', '/webhooks/1'],

  [
    'pixTransactions.list',
    (c) => c.pixTransactions.list(),
    'GET',
    '/pix/transactions',
  ],
  [
    'pixTransactions.getById',
    (c) => c.pixTransactions.getById('1'),
    'GET',
    '/pix/transactions/1',
  ],
  [
    'pixTransactions.cancel',
    (c) => c.pixTransactions.cancel('1'),
    'POST',
    '/pix/transactions/1/cancel',
  ],
  [
    'pixQrCodes.newStatic',
    (c) => c.pixQrCodes.newStatic({ addressKey: 'k', value: 10 }),
    'POST',
    '/pix/qrCodes/static',
    { addressKey: 'k', value: 10 },
  ],

  [
    'invoices.create',
    (c) => c.invoices.create(body),
    'POST',
    '/invoices',
    body,
  ],
  ['invoices.list', (c) => c.invoices.list(), 'GET', '/invoices'],
  ['invoices.getById', (c) => c.invoices.getById('1'), 'GET', '/invoices/1'],
  [
    'invoices.updateById',
    (c) => c.invoices.updateById('1', body),
    'POST',
    '/invoices/1',
    body,
  ],
  [
    'invoices.authorize',
    (c) => c.invoices.authorize('1'),
    'POST',
    '/invoices/1/authorize',
  ],
  [
    'invoices.cancel',
    (c) => c.invoices.cancel('1'),
    'POST',
    '/invoices/1/cancel',
  ],

  ['bill.create', (c) => c.bill.create(body), 'POST', '/bill', body],
  ['bill.list', (c) => c.bill.list(), 'GET', '/bill'],
  [
    'bill.simulate',
    (c) => c.bill.simulate(body),
    'POST',
    '/bill/simulate',
    body,
  ],
  ['bill.getById', (c) => c.bill.getById('1'), 'GET', '/bill/1'],
  ['bill.cancel', (c) => c.bill.cancel('1'), 'POST', '/bill/1/cancel'],

  [
    'transfers.create',
    (c) => c.transfers.create(body),
    'POST',
    '/transfers',
    body,
  ],
  [
    'transfers.createInternal',
    (c) => c.transfers.createInternal(body),
    'POST',
    '/transfers/',
    body,
  ],
  ['transfers.list', (c) => c.transfers.list(), 'GET', '/transfers'],
  ['transfers.getById', (c) => c.transfers.getById('1'), 'GET', '/transfers/1'],
  [
    'transfers.cancel',
    (c) => c.transfers.cancel('1'),
    'POST',
    '/transfers/1/cancel',
  ],

  [
    'myAccount.commercialInfo',
    (c) => c.myAccount.commercialInfo(),
    'GET',
    '/myAccount/commercialInfo',
  ],
  [
    'myAccount.updateCommercialInfo',
    (c) => c.myAccount.updateCommercialInfo(body),
    'PUT',
    '/myAccount/commercialInfo',
    body,
  ],
  [
    'myAccount.paymentCheckoutConfig',
    (c) => c.myAccount.paymentCheckoutConfig(),
    'GET',
    '/myAccount/paymentCheckoutConfig',
  ],
  [
    'myAccount.updatePaymentCheckoutConfig',
    (c) => c.myAccount.updatePaymentCheckoutConfig(body),
    'POST',
    '/myAccount/paymentCheckoutConfig',
    body,
  ],
  [
    'myAccount.accountNumber',
    (c) => c.myAccount.accountNumber(),
    'GET',
    '/myAccount/accountNumber/',
  ],
  ['myAccount.fees', (c) => c.myAccount.fees(), 'GET', '/myAccount/fees'],
  ['myAccount.status', (c) => c.myAccount.status(), 'GET', '/myAccount/status'],
  ['myAccount.walletIds', (c) => c.myAccount.walletIds(), 'GET', '/wallets'],
  ['myAccount.delete', (c) => c.myAccount.delete(), 'DELETE', '/myAccount/'],

  [
    'accounts.create',
    (c) => c.accounts.create(body),
    'POST',
    '/accounts',
    body,
  ],
  ['accounts.list', (c) => c.accounts.list(), 'GET', '/accounts'],
  ['accounts.getById', (c) => c.accounts.getById('1'), 'GET', '/accounts/1'],
];

describe('HTTP requests', () => {
  test.each(requests)('%s', async (...row) => {
    // Rest args: com parâmetros nomeados o jest injeta `done` nas linhas sem corpo.
    const [, call, method, url, expectedBody] = row;
    await expect(call(createClient())).resolves.toEqual({ id: 'ok' });
    expect(received).toEqual({ method, url, body: expectedBody });
  });

  test('covers every public client method', () => {
    const client = createClient();
    const methods = Object.entries(client)
      .filter(([, api]) => typeof api === 'object')
      .flatMap(([name, api]) =>
        Object.getOwnPropertyNames(Object.getPrototypeOf(api))
          .filter((method) => method !== 'constructor')
          .map((method) => `${name}.${method}`),
      );

    expect(requests.map(([name]) => name).sort()).toEqual(methods.sort());
  });
});

describe('dates in the request body', () => {
  const sentDueDate = async (dueDate: string | Date) => {
    await createClient().payments.new({ ...body, dueDate });
    return (received.body as { dueDate: string }).dueDate;
  };

  test.each([
    ['UTC midnight', new Date('2027-01-01')],
    ['midnight in Brazil', new Date('2027-01-01T00:00:00-03:00')],
    ['string', '2027-01-01'],
  ])('sends %s as YYYY-MM-DD', async (_, dueDate) => {
    await expect(sentDueDate(dueDate)).resolves.toBe('2027-01-01');
  });

  test('reaches nested values, arrays and class instances', async () => {
    class Payment {
      paymentDate = new Date('2027-01-01');
      items = [{ date: new Date('2027-01-02') }];
    }

    await createClient().payments.receiveInCash('1', new Payment());

    expect(received.body).toEqual({
      paymentDate: '2027-01-01',
      items: [{ date: '2027-01-02' }],
    });
  });

  test('keeps the time of expirationDate and does not change the input', async () => {
    const expirationDate = new Date('2027-01-01T14:20:50Z');
    const params = { ...body, expirationDate };

    await createClient().pixQrCodes.newStatic(params);

    expect(received.body).toMatchObject({
      expirationDate: '2027-01-01T14:20:50.000Z',
    });
    expect(params.expirationDate).toBe(expirationDate);
  });

  test('rejects an invalid Date', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await expect(sentDueDate(new Date('invalid'))).rejects.toThrow(RangeError);
    jest.restoreAllMocks();
  });
});

describe('error logging', () => {
  const apiKey = '$aact_secret_key';
  let logged: string;

  beforeEach(() => {
    logged = '';
    jest.spyOn(console, 'error').mockImplementation((...args) => {
      logged += inspect(args, { depth: null, showHidden: true });
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const payWithCard = (client: AsaasClient) =>
    client.payments.new({
      ...body,
      creditCard: { number: '4111111111111111', ccv: '987' },
      creditCardHolderInfo: { cpfCnpj: '24971563792' },
    });

  const expectNoSecrets = () => {
    for (const secret of [apiKey, '4111111111111111', '987', '24971563792']) {
      expect(logged).not.toContain(secret);
    }
  };

  test('logs the API answer without the API key or the request body', async () => {
    reply = {
      status: 400,
      body: { errors: [{ code: 'invalid_value', description: 'Inválido' }] },
    };

    await expect(payWithCard(createClient(apiKey))).rejects.toMatchObject({
      response: { status: 400 },
    });

    expect(console.error).toHaveBeenCalledWith('Erro ao criar a cobrança:', {
      message: 'Request failed with status code 400',
      code: 'ERR_BAD_REQUEST',
      method: 'POST',
      url: '/payments',
      status: 400,
      errors: [{ code: 'invalid_value', description: 'Inválido' }],
    });
    expectNoSecrets();
  });

  test.each(requests)('%s never logs the API key', async (...row) => {
    reply = { status: 401, body: { errors: [] } };

    await expect(row[1](createClient(apiKey))).rejects.toThrow();

    expect(logged).toContain('401');
    expect(logged).not.toContain(apiKey);
  });

  test('does not leak secrets when there is no response', async () => {
    const client = new AsaasClient(apiKey, { baseUrl: 'http://127.0.0.1:1' });

    await expect(payWithCard(client)).rejects.toThrow();

    expect(logged).toContain('ECONNREFUSED');
    expectNoSecrets();
  });
});

describe('PhoneRechargeWebhook', () => {
  test('uses the event names sent by the API, including on old keys', () => {
    expect(PhoneRechargeWebhook.MOBILE_PHONE_RECHARGE_CONFIRMED).toBe(
      'MOBILE_PHONE_RECHARGE_CONFIRMED',
    );
    expect(PhoneRechargeWebhook.PHONE_RECHARGE_CONFIRMED).toBe(
      'MOBILE_PHONE_RECHARGE_CONFIRMED',
    );
  });
});
