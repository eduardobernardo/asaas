import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import { inspect } from 'util';
import { AsaasClient, AsaasError, AsaasOptions } from '../index';
import { serializeDates } from '../utils/serialize-dates';

// Servidor HTTP real no lugar de um mock do axios: o que se verifica aqui é o
// que de fato sai pela rede (verbo, URL e corpo).
let server: Server;
let baseUrl: string;
let received: { method?: string; url?: string; body: unknown };
let reply: { status: number; body: unknown };

async function parseBody(raw: Buffer, contentType = '') {
  if (raw.length === 0) return undefined;
  if (!contentType.startsWith('multipart/form-data')) {
    return JSON.parse(raw.toString());
  }

  const form = await new Response(raw, {
    headers: { 'content-type': contentType },
  }).formData();
  const fields: Record<string, unknown> = {};
  for (const [name, value] of form.entries()) {
    const field =
      typeof value === 'string'
        ? value
        : { name: value.name, type: value.type, content: await value.text() };
    fields[name] = name in fields ? [fields[name], field].flat() : field;
  }
  return fields;
}

beforeAll((done) => {
  server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', async () => {
      try {
        received = {
          method: req.method,
          url: req.url,
          body: await parseBody(
            Buffer.concat(chunks),
            req.headers['content-type'],
          ),
        };
        res.writeHead(reply.status, { 'content-type': 'application/json' });
        res.end(JSON.stringify(reply.body));
      } catch {
        res.writeHead(500);
        res.end();
      }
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

const pdf = {
  content: Buffer.from('pdf'),
  fileName: 'a.pdf',
  contentType: 'application/pdf',
};
const sentPdf = { name: 'a.pdf', type: 'application/pdf', content: 'pdf' };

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
    (c) => c.installments.refund('1', { value: 5 }),
    'POST',
    '/installments/1/refund',
    { value: 5 },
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
    (c) => c.subscriptions.getPayments('1', { status: 'PENDING' }),
    'GET',
    '/subscriptions/1/payments?status=PENDING',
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
    (c) => c.invoices.cancel('1', { cancelOnlyOnAsaas: true }),
    'POST',
    '/invoices/1/cancel',
    { cancelOnlyOnAsaas: true },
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
    (c) =>
      c.myAccount.updatePaymentCheckoutConfig({
        fontColor: '#000',
        infoBackgroundColor: '#111',
        logoBackgroundColor: '#222',
        enabled: true,
        logoFile: pdf,
      }),
    'POST',
    '/myAccount/paymentCheckoutConfig',
    {
      fontColor: '#000',
      infoBackgroundColor: '#111',
      logoBackgroundColor: '#222',
      enabled: 'true',
      logoFile: sentPdf,
    },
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
  [
    'myAccount.delete',
    (c) => c.myAccount.delete({ removeReason: 'x' }),
    'DELETE',
    '/myAccount/?removeReason=x',
  ],

  [
    'accounts.create',
    (c) => c.accounts.create(body),
    'POST',
    '/accounts',
    body,
  ],
  ['accounts.list', (c) => c.accounts.list(), 'GET', '/accounts'],
  ['accounts.getById', (c) => c.accounts.getById('1'), 'GET', '/accounts/1'],

  [
    'checkouts.create',
    (c) => c.checkouts.create(body),
    'POST',
    '/checkouts',
    body,
  ],
  [
    'checkouts.cancel',
    (c) => c.checkouts.cancel('1'),
    'POST',
    '/checkouts/1/cancel',
  ],
  [
    'pixAutomatic.createAuthorization',
    (c) => c.pixAutomatic.createAuthorization(body),
    'POST',
    '/pix/automatic/authorizations',
    body,
  ],
  [
    'pixAutomatic.listAuthorizations',
    (c) => c.pixAutomatic.listAuthorizations({ limit: 1 }),
    'GET',
    '/pix/automatic/authorizations?limit=1',
  ],
  [
    'pixAutomatic.getAuthorizationById',
    (c) => c.pixAutomatic.getAuthorizationById('1'),
    'GET',
    '/pix/automatic/authorizations/1',
  ],
  [
    'pixAutomatic.cancelAuthorization',
    (c) => c.pixAutomatic.cancelAuthorization('1'),
    'DELETE',
    '/pix/automatic/authorizations/1',
  ],
  [
    'pixAutomatic.listPaymentInstructions',
    (c) => c.pixAutomatic.listPaymentInstructions({ paymentId: '1' }),
    'GET',
    '/pix/automatic/paymentInstructions?paymentId=1',
  ],
  [
    'pixAutomatic.getPaymentInstructionById',
    (c) => c.pixAutomatic.getPaymentInstructionById('1'),
    'GET',
    '/pix/automatic/paymentInstructions/1',
  ],
  [
    'pixAddressKeys.create',
    (c) => c.pixAddressKeys.create(),
    'POST',
    '/pix/addressKeys',
    { type: 'EVP' },
  ],
  [
    'pixAddressKeys.list',
    (c) => c.pixAddressKeys.list({ status: 'ACTIVE' }),
    'GET',
    '/pix/addressKeys?status=ACTIVE',
  ],
  [
    'pixAddressKeys.getById',
    (c) => c.pixAddressKeys.getById('1'),
    'GET',
    '/pix/addressKeys/1',
  ],
  [
    'pixAddressKeys.delete',
    (c) => c.pixAddressKeys.delete('1'),
    'DELETE',
    '/pix/addressKeys/1',
  ],
  [
    'pixAddressKeys.getExternal',
    (c) => c.pixAddressKeys.getExternal({ type: 'CPF', key: '1' }),
    'GET',
    '/pix/addressKeys/external?type=CPF&key=1',
  ],
  [
    'pixAddressKeys.tokenBucket',
    (c) => c.pixAddressKeys.tokenBucket(),
    'GET',
    '/pix/tokenBucket/addressKey',
  ],
  [
    'pixQrCodes.deleteStatic',
    (c) => c.pixQrCodes.deleteStatic('1'),
    'DELETE',
    '/pix/qrCodes/static/1',
  ],
  [
    'pixQrCodes.decode',
    (c) => c.pixQrCodes.decode(body),
    'POST',
    '/pix/qrCodes/decode',
    body,
  ],
  [
    'pixQrCodes.pay',
    (c) => c.pixQrCodes.pay(body),
    'POST',
    '/pix/qrCodes/pay',
    body,
  ],
  [
    'creditCards.tokenize',
    (c) => c.creditCards.tokenize(body),
    'POST',
    '/creditCard/tokenizeCreditCard',
    body,
  ],
  [
    'creditCards.preAuthorizationConfig',
    (c) => c.creditCards.preAuthorizationConfig(),
    'GET',
    '/creditCard/preAuthorization/config',
  ],
  [
    'creditCards.updatePreAuthorizationConfig',
    (c) => c.creditCards.updatePreAuthorizationConfig({ daysToExpire: 5 }),
    'POST',
    '/creditCard/preAuthorization/config',
    { daysToExpire: 5 },
  ],
  [
    'payments.payWithCreditCard',
    (c) => c.payments.payWithCreditCard('1', body),
    'POST',
    '/payments/1/payWithCreditCard',
    body,
  ],
  [
    'payments.captureAuthorizedPayment',
    (c) => c.payments.captureAuthorizedPayment('1'),
    'POST',
    '/payments/1/captureAuthorizedPayment',
  ],
  [
    'payments.status',
    (c) => c.payments.status('1'),
    'GET',
    '/payments/1/status',
  ],
  [
    'payments.billingInfo',
    (c) => c.payments.billingInfo('1'),
    'GET',
    '/payments/1/billingInfo',
  ],
  [
    'paymentLinks.create',
    (c) => c.paymentLinks.create(body),
    'POST',
    '/paymentLinks',
    body,
  ],
  [
    'paymentLinks.list',
    (c) => c.paymentLinks.list({ active: true }),
    'GET',
    '/paymentLinks?active=true',
  ],
  [
    'paymentLinks.getById',
    (c) => c.paymentLinks.getById('1'),
    'GET',
    '/paymentLinks/1',
  ],
  [
    'paymentLinks.updateById',
    (c) => c.paymentLinks.updateById('1', body),
    'PUT',
    '/paymentLinks/1',
    body,
  ],
  [
    'paymentLinks.delete',
    (c) => c.paymentLinks.delete('1'),
    'DELETE',
    '/paymentLinks/1',
  ],
  [
    'paymentLinks.restore',
    (c) => c.paymentLinks.restore('1'),
    'POST',
    '/paymentLinks/1/restore',
  ],
  [
    'paymentLinks.addImage',
    (c) =>
      c.paymentLinks.addImage('1', {
        image: Buffer.from('png'),
        fileName: 'cover.png',
        contentType: 'image/png',
        main: true,
      }),
    'POST',
    '/paymentLinks/1/images',
    {
      image: { name: 'cover.png', type: 'image/png', content: 'png' },
      main: 'true',
    },
  ],
  [
    'paymentLinks.listImages',
    (c) => c.paymentLinks.listImages('1'),
    'GET',
    '/paymentLinks/1/images',
  ],
  [
    'paymentLinks.getImageById',
    (c) => c.paymentLinks.getImageById('1', '2'),
    'GET',
    '/paymentLinks/1/images/2',
  ],
  [
    'paymentLinks.deleteImage',
    (c) => c.paymentLinks.deleteImage('1', '2'),
    'DELETE',
    '/paymentLinks/1/images/2',
  ],
  [
    'paymentLinks.setMainImage',
    (c) => c.paymentLinks.setMainImage('1', '2'),
    'PUT',
    '/paymentLinks/1/images/2/setAsMain',
  ],
  ['finance.balance', (c) => c.finance.balance(), 'GET', '/finance/balance'],
  [
    'finance.paymentStatistics',
    (c) => c.finance.paymentStatistics({ status: 'RECEIVED' }),
    'GET',
    '/finance/payment/statistics?status=RECEIVED',
  ],
  [
    'finance.splitStatistics',
    (c) => c.finance.splitStatistics(),
    'GET',
    '/finance/split/statistics',
  ],
  [
    'pixAutomatic.retryPaymentInstruction',
    (c) =>
      c.pixAutomatic.retryPaymentInstruction('1', {
        dueDate: new Date('2027-01-01'),
      }),
    'POST',
    '/pix/automatic/paymentInstructions/1/retries',
    { dueDate: '2027-01-01' },
  ],
  [
    'anticipations.create',
    (c) =>
      c.anticipations.create({
        payment: 'pay_1',
        documents: pdf,
      }),
    'POST',
    '/anticipations',
    {
      payment: 'pay_1',
      documents: sentPdf,
    },
  ],
  [
    'anticipations.list',
    (c) => c.anticipations.list({ limit: 1 }),
    'GET',
    '/anticipations?limit=1',
  ],
  [
    'anticipations.getById',
    (c) => c.anticipations.getById('1'),
    'GET',
    '/anticipations/1',
  ],
  [
    'anticipations.cancel',
    (c) => c.anticipations.cancel('1'),
    'POST',
    '/anticipations/1/cancel',
  ],
  [
    'anticipations.simulate',
    (c) => c.anticipations.simulate(body),
    'POST',
    '/anticipations/simulate',
    body,
  ],
  [
    'anticipations.limits',
    (c) => c.anticipations.limits(),
    'GET',
    '/anticipations/limits',
  ],
  [
    'anticipations.config',
    (c) => c.anticipations.config(),
    'GET',
    '/anticipations/configurations',
  ],
  [
    'anticipations.updateConfig',
    (c) => c.anticipations.updateConfig({ creditCardAutomaticEnabled: true }),
    'PUT',
    '/anticipations/configurations',
    { creditCardAutomaticEnabled: true },
  ],
  [
    'chargebacks.list',
    (c) => c.chargebacks.list({ limit: 1 }),
    'GET',
    '/chargebacks/?limit=1',
  ],
  [
    'chargebacks.getByPaymentId',
    (c) => c.chargebacks.getByPaymentId('1'),
    'GET',
    '/payments/1/chargeback',
  ],
  [
    'chargebacks.dispute',
    (c) =>
      c.chargebacks.dispute('1', {
        files: [pdf, pdf],
      }),
    'POST',
    '/chargebacks/1/dispute',
    { files: [sentPdf, sentPdf] },
  ],
  [
    'creditBureauReports.create',
    (c) => c.creditBureauReports.create(body),
    'POST',
    '/creditBureauReport',
    body,
  ],
  [
    'creditBureauReports.list',
    (c) => c.creditBureauReports.list({ limit: 1 }),
    'GET',
    '/creditBureauReport?limit=1',
  ],
  [
    'creditBureauReports.getById',
    (c) => c.creditBureauReports.getById('1'),
    'GET',
    '/creditBureauReport/1',
  ],
  [
    'notifications.updateById',
    (c) => c.notifications.updateById('1', body),
    'PUT',
    '/notifications/1',
    body,
  ],
  [
    'notifications.updateBatch',
    (c) => c.notifications.updateBatch(body),
    'PUT',
    '/notifications/batch',
    body,
  ],
  [
    'financialTransactions.list',
    (c) => c.financialTransactions.list({ limit: 1 }),
    'GET',
    '/financialTransactions?limit=1',
  ],
  ['fiscalInfo.get', (c) => c.fiscalInfo.get(), 'GET', '/fiscalInfo/'],
  [
    'fiscalInfo.save',
    (c) =>
      c.fiscalInfo.save({
        email: 'a@b.c',
        simplesNacional: true,
        certificateFile: pdf,
      }),
    'POST',
    '/fiscalInfo/',
    {
      email: 'a@b.c',
      simplesNacional: 'true',
      certificateFile: sentPdf,
    },
  ],
  [
    'fiscalInfo.municipalOptions',
    (c) => c.fiscalInfo.municipalOptions(),
    'GET',
    '/fiscalInfo/municipalOptions',
  ],
  [
    'fiscalInfo.updateNationalPortal',
    (c) => c.fiscalInfo.updateNationalPortal({ enabled: true }),
    'POST',
    '/fiscalInfo/nationalPortal',
    { enabled: true },
  ],
  [
    'fiscalInfo.preferences',
    (c) => c.fiscalInfo.preferences(),
    'GET',
    '/fiscalInfo/preferences',
  ],
  [
    'fiscalInfo.updatePreferences',
    (c) => c.fiscalInfo.updatePreferences(body),
    'POST',
    '/fiscalInfo/preferences',
    body,
  ],
  [
    'fiscalInfo.listServices',
    (c) => c.fiscalInfo.listServices({ limit: 1 }),
    'GET',
    '/fiscalInfo/services?limit=1',
  ],
  [
    'fiscalInfo.listFederalServiceCodes',
    (c) => c.fiscalInfo.listFederalServiceCodes({ limit: 1 }),
    'GET',
    '/fiscalInfo/federalServiceCodes?limit=1',
  ],
  [
    'fiscalInfo.listNbsCodes',
    (c) => c.fiscalInfo.listNbsCodes({ limit: 1 }),
    'GET',
    '/fiscalInfo/nbsCodes?limit=1',
  ],
  [
    'fiscalInfo.listOperationIndicatorCodes',
    (c) => c.fiscalInfo.listOperationIndicatorCodes({ limit: 1 }),
    'GET',
    '/fiscalInfo/operationIndicatorCodes?limit=1',
  ],
  [
    'fiscalInfo.listTaxClassificationCodes',
    (c) => c.fiscalInfo.listTaxClassificationCodes({ limit: 1 }),
    'GET',
    '/fiscalInfo/taxClassificationCodes?limit=1',
  ],
  [
    'fiscalInfo.listTaxSituationCodes',
    (c) => c.fiscalInfo.listTaxSituationCodes({ limit: 1 }),
    'GET',
    '/fiscalInfo/taxSituationCodes?limit=1',
  ],
  [
    'leanPayments.new',
    (c) => c.leanPayments.new(body),
    'POST',
    '/lean/payments',
    body,
  ],
  [
    'leanPayments.list',
    (c) => c.leanPayments.list({ limit: 1 }),
    'GET',
    '/lean/payments?limit=1',
  ],
  [
    'leanPayments.getById',
    (c) => c.leanPayments.getById('1'),
    'GET',
    '/lean/payments/1',
  ],
  [
    'leanPayments.updateById',
    (c) => c.leanPayments.updateById('1', body),
    'PUT',
    '/lean/payments/1',
    body,
  ],
  [
    'leanPayments.delete',
    (c) => c.leanPayments.delete('1'),
    'DELETE',
    '/lean/payments/1',
  ],
  [
    'leanPayments.restore',
    (c) => c.leanPayments.restore('1'),
    'POST',
    '/lean/payments/1/restore',
  ],
  [
    'leanPayments.refund',
    (c) => c.leanPayments.refund('1', body),
    'POST',
    '/lean/payments/1/refund',
    body,
  ],
  [
    'leanPayments.receiveInCash',
    (c) => c.leanPayments.receiveInCash('1', body),
    'POST',
    '/lean/payments/1/receiveInCash',
    body,
  ],
  [
    'leanPayments.undoReceivedInCash',
    (c) => c.leanPayments.undoReceivedInCash('1'),
    'POST',
    '/lean/payments/1/undoReceivedInCash',
  ],
  [
    'leanPayments.captureAuthorizedPayment',
    (c) => c.leanPayments.captureAuthorizedPayment('1'),
    'POST',
    '/lean/payments/1/captureAuthorizedPayment',
  ],
  [
    'mobilePhoneRecharges.create',
    (c) => c.mobilePhoneRecharges.create(body),
    'POST',
    '/mobilePhoneRecharges',
    body,
  ],
  [
    'mobilePhoneRecharges.list',
    (c) => c.mobilePhoneRecharges.list({ limit: 1 }),
    'GET',
    '/mobilePhoneRecharges?limit=1',
  ],
  [
    'mobilePhoneRecharges.getById',
    (c) => c.mobilePhoneRecharges.getById('1'),
    'GET',
    '/mobilePhoneRecharges/1',
  ],
  [
    'mobilePhoneRecharges.cancel',
    (c) => c.mobilePhoneRecharges.cancel('1'),
    'POST',
    '/mobilePhoneRecharges/1/cancel',
  ],
  [
    'mobilePhoneRecharges.provider',
    (c) => c.mobilePhoneRecharges.provider('2'),
    'GET',
    '/mobilePhoneRecharges/2/provider',
  ],
  [
    'accountDocuments.list',
    (c) => c.accountDocuments.list(),
    'GET',
    '/myAccount/documents',
  ],
  [
    'accountDocuments.send',
    (c) =>
      c.accountDocuments.send('1', {
        type: 'IDENTIFICATION',
        documentFile: pdf,
      }),
    'POST',
    '/myAccount/documents/1',
    {
      type: 'IDENTIFICATION',
      documentFile: sentPdf,
    },
  ],
  [
    'accountDocuments.getFileById',
    (c) => c.accountDocuments.getFileById('1'),
    'GET',
    '/myAccount/documents/files/1',
  ],
  [
    'accountDocuments.updateFile',
    (c) =>
      c.accountDocuments.updateFile('1', {
        documentFile: pdf,
      }),
    'POST',
    '/myAccount/documents/files/1',
    {
      documentFile: sentPdf,
    },
  ],
  [
    'accountDocuments.deleteFile',
    (c) => c.accountDocuments.deleteFile('1'),
    'DELETE',
    '/myAccount/documents/files/1',
  ],
  [
    'paymentDunnings.create',
    (c) =>
      c.paymentDunnings.create({
        ...body,
        documents: pdf,
      }),
    'POST',
    '/paymentDunnings',
    {
      ...body,
      documents: sentPdf,
    },
  ],
  [
    'paymentDunnings.list',
    (c) => c.paymentDunnings.list({ limit: 1 }),
    'GET',
    '/paymentDunnings?limit=1',
  ],
  [
    'paymentDunnings.listAvailablePayments',
    (c) => c.paymentDunnings.listAvailablePayments({ limit: 1 }),
    'GET',
    '/paymentDunnings/paymentsAvailableForDunning?limit=1',
  ],
  [
    'paymentDunnings.simulate',
    (c) => c.paymentDunnings.simulate({ payment: 'pay_1' }),
    'POST',
    '/paymentDunnings/simulate?payment=pay_1',
  ],
  [
    'paymentDunnings.getById',
    (c) => c.paymentDunnings.getById('1'),
    'GET',
    '/paymentDunnings/1',
  ],
  [
    'paymentDunnings.cancel',
    (c) => c.paymentDunnings.cancel('1'),
    'POST',
    '/paymentDunnings/1/cancel',
  ],
  [
    'paymentDunnings.resendDocuments',
    (c) =>
      c.paymentDunnings.resendDocuments('1', {
        documents: pdf,
      }),
    'POST',
    '/paymentDunnings/1/documents',
    { documents: sentPdf },
  ],
  [
    'paymentDunnings.getHistory',
    (c) => c.paymentDunnings.getHistory('1', { limit: 1 }),
    'GET',
    '/paymentDunnings/1/history?limit=1',
  ],
  [
    'paymentDunnings.getPartialPayments',
    (c) => c.paymentDunnings.getPartialPayments('1', { limit: 1 }),
    'GET',
    '/paymentDunnings/1/partialPayments?limit=1',
  ],
  [
    'splits.listPaid',
    (c) => c.splits.listPaid({ limit: 1 }),
    'GET',
    '/payments/splits/paid?limit=1',
  ],
  [
    'splits.getPaidById',
    (c) => c.splits.getPaidById('1'),
    'GET',
    '/payments/splits/paid/1',
  ],
  [
    'splits.listReceived',
    (c) => c.splits.listReceived({ limit: 1 }),
    'GET',
    '/payments/splits/received?limit=1',
  ],
  [
    'splits.getReceivedById',
    (c) => c.splits.getReceivedById('1'),
    'GET',
    '/payments/splits/received/1',
  ],
  [
    'pixRecurring.list',
    (c) => c.pixRecurring.list({ limit: 1 }),
    'GET',
    '/pix/transactions/recurrings?limit=1',
  ],
  [
    'pixRecurring.getById',
    (c) => c.pixRecurring.getById('1'),
    'GET',
    '/pix/transactions/recurrings/1',
  ],
  [
    'pixRecurring.cancel',
    (c) => c.pixRecurring.cancel('1'),
    'POST',
    '/pix/transactions/recurrings/1/cancel',
  ],
  [
    'pixRecurring.listItems',
    (c) => c.pixRecurring.listItems('1', { limit: 1 }),
    'GET',
    '/pix/transactions/recurrings/1/items?limit=1',
  ],
  [
    'pixRecurring.cancelItem',
    (c) => c.pixRecurring.cancelItem('2'),
    'POST',
    '/pix/transactions/recurrings/items/2/cancel',
  ],
  [
    'escrow.defaultConfig',
    (c) => c.escrow.defaultConfig(),
    'GET',
    '/accounts/escrow',
  ],
  [
    'escrow.updateDefaultConfig',
    (c) => c.escrow.updateDefaultConfig({ daysToExpire: 5 }),
    'POST',
    '/accounts/escrow',
    { daysToExpire: 5 },
  ],
  [
    'escrow.accountConfig',
    (c) => c.escrow.accountConfig('2'),
    'GET',
    '/accounts/2/escrow',
  ],
  [
    'escrow.updateAccountConfig',
    (c) => c.escrow.updateAccountConfig('2', { daysToExpire: 5 }),
    'POST',
    '/accounts/2/escrow',
    { daysToExpire: 5 },
  ],
  [
    'escrow.getByPaymentId',
    (c) => c.escrow.getByPaymentId('1'),
    'GET',
    '/payments/1/escrow',
  ],
  ['escrow.finish', (c) => c.escrow.finish('1'), 'POST', '/escrow/1/finish'],
  [
    'sandbox.approveAccount',
    (c) => c.sandbox.approveAccount(),
    'POST',
    '/sandbox/myAccount/approve',
  ],
  [
    'sandbox.updateAccountOpeningPermission',
    (c) =>
      c.sandbox.updateAccountOpeningPermission({
        status: 'ACCOUNT_OPENING_ALLOWED',
      }),
    'POST',
    '/sandbox/myAccount/accountOpeningPermission/updateStatus',
    { status: 'ACCOUNT_OPENING_ALLOWED' },
  ],
  [
    'sandbox.confirmPayment',
    (c) => c.sandbox.confirmPayment('1'),
    'POST',
    '/sandbox/payment/1/confirm',
  ],
  [
    'sandbox.forceOverdue',
    (c) => c.sandbox.forceOverdue('1'),
    'POST',
    '/sandbox/payment/1/overdue',
  ],
  [
    'sandbox.confirmRefund',
    (c) => c.sandbox.confirmRefund('1'),
    'POST',
    '/sandbox/payment/1/refund/confirm',
  ],
  [
    'sandbox.failRefund',
    (c) => c.sandbox.failRefund('1'),
    'POST',
    '/sandbox/payment/1/refund/fail',
  ],
  [
    'sandbox.startChargeback',
    (c) => c.sandbox.startChargeback('1'),
    'POST',
    '/sandbox/payment/1/chargeback',
  ],
  [
    'sandbox.disputeChargeback',
    (c) => c.sandbox.disputeChargeback('1'),
    'POST',
    '/sandbox/payment/1/chargeback/dispute',
  ],
  [
    'sandbox.winChargebackDispute',
    (c) => c.sandbox.winChargebackDispute('1'),
    'POST',
    '/sandbox/payment/1/chargeback/dispute/win',
  ],
  [
    'sandbox.loseChargebackDispute',
    (c) => c.sandbox.loseChargebackDispute('1'),
    'POST',
    '/sandbox/payment/1/chargeback/dispute/lose',
  ],
  ['accounts.delete', (c) => c.accounts.delete('1'), 'DELETE', '/accounts/1'],
  [
    'accounts.resendActivationLink',
    (c) => c.accounts.resendActivationLink('1'),
    'POST',
    '/accounts/1/resendActivationLink',
  ],
  [
    'accounts.listAccessTokens',
    (c) => c.accounts.listAccessTokens('1'),
    'GET',
    '/accounts/1/accessTokens',
  ],
  [
    'accounts.createAccessToken',
    (c) => c.accounts.createAccessToken('1', body),
    'POST',
    '/accounts/1/accessTokens',
    body,
  ],
  [
    'accounts.updateAccessToken',
    (c) => c.accounts.updateAccessToken('1', '2', body),
    'PUT',
    '/accounts/1/accessTokens/2',
    body,
  ],
  [
    'accounts.deleteAccessToken',
    (c) => c.accounts.deleteAccessToken('1', '2'),
    'DELETE',
    '/accounts/1/accessTokens/2',
  ],
  [
    'customers.getNotifications',
    (c) => c.customers.getNotifications('1', { limit: 1 }),
    'GET',
    '/customers/1/notifications?limit=1',
  ],
  [
    'installments.create',
    (c) => c.installments.create(body),
    'POST',
    '/installments',
    body,
  ],
  [
    'installments.getPayments',
    (c) => c.installments.getPayments('1', { limit: 1 }),
    'GET',
    '/installments/1/payments?limit=1',
  ],
  [
    'installments.deletePayments',
    (c) => c.installments.deletePayments('1'),
    'DELETE',
    '/installments/1/payments',
  ],
  [
    'installments.updateSplits',
    (c) => c.installments.updateSplits('1', body),
    'PUT',
    '/installments/1/splits',
    body,
  ],
  [
    'myAccount.accountOpeningPermission',
    (c) => c.myAccount.accountOpeningPermission(),
    'GET',
    '/myAccount/accountOpeningPermission/',
  ],
  [
    'myAccount.queryAccountOpeningPermission',
    (c) => c.myAccount.queryAccountOpeningPermission(),
    'POST',
    '/myAccount/accountOpeningPermission/query',
  ],
  [
    'payments.payWithCard',
    (c) => c.payments.payWithCard('1', body),
    'POST',
    '/payments/1/payWithCard',
    body,
  ],
  [
    'payments.simulate',
    (c) => c.payments.simulate(body),
    'POST',
    '/payments/simulate',
    body,
  ],
  [
    'payments.viewingInfo',
    (c) => c.payments.viewingInfo('1'),
    'GET',
    '/payments/1/viewingInfo',
  ],
  [
    'payments.listRefunds',
    (c) => c.payments.listRefunds('1', { limit: 1 }),
    'GET',
    '/payments/1/refunds?limit=1',
  ],
  [
    'payments.refundBankSlip',
    (c) => c.payments.refundBankSlip('1'),
    'POST',
    '/payments/1/bankSlip/refund',
  ],
  [
    'payments.contractualEffectRestrictions',
    (c) => c.payments.contractualEffectRestrictions('1', { limit: 1 }),
    'GET',
    '/payments/1/contractualEffectRestrictions?limit=1',
  ],
  [
    'payments.listDocuments',
    (c) => c.payments.listDocuments('1', { limit: 1 }),
    'GET',
    '/payments/1/documents?limit=1',
  ],
  [
    'payments.uploadDocument',
    (c) =>
      c.payments.uploadDocument('1', {
        availableAfterPayment: false,
        type: 'INVOICE',
        file: pdf,
      }),
    'POST',
    '/payments/1/documents',
    {
      availableAfterPayment: 'false',
      type: 'INVOICE',
      file: sentPdf,
    },
  ],
  [
    'payments.getDocumentById',
    (c) => c.payments.getDocumentById('1', '2'),
    'GET',
    '/payments/1/documents/2',
  ],
  [
    'payments.updateDocument',
    (c) => c.payments.updateDocument('1', '2', body),
    'PUT',
    '/payments/1/documents/2',
    body,
  ],
  [
    'payments.deleteDocument',
    (c) => c.payments.deleteDocument('1', '2'),
    'DELETE',
    '/payments/1/documents/2',
  ],
  [
    'subscriptions.updateCreditCard',
    (c) => c.subscriptions.updateCreditCard('1', body),
    'POST',
    '/subscriptions/1/updateCreditCard',
    body,
  ],
  [
    'subscriptions.paymentBook',
    (c) => c.subscriptions.paymentBook('1', { month: 12, year: 2027 }),
    'GET',
    '/subscriptions/1/paymentBook?month=12&year=2027',
  ],
  [
    'subscriptions.getInvoices',
    (c) => c.subscriptions.getInvoices('1', { limit: 1 }),
    'GET',
    '/subscriptions/1/invoices?limit=1',
  ],
  [
    'subscriptions.invoiceSettings',
    (c) => c.subscriptions.invoiceSettings('1'),
    'GET',
    '/subscriptions/1/invoiceSettings',
  ],
  [
    'subscriptions.createInvoiceSettings',
    (c) => c.subscriptions.createInvoiceSettings('1', body),
    'POST',
    '/subscriptions/1/invoiceSettings',
    body,
  ],
  [
    'subscriptions.updateInvoiceSettings',
    (c) => c.subscriptions.updateInvoiceSettings('1', body),
    'PUT',
    '/subscriptions/1/invoiceSettings',
    body,
  ],
  [
    'subscriptions.deleteInvoiceSettings',
    (c) => c.subscriptions.deleteInvoiceSettings('1'),
    'DELETE',
    '/subscriptions/1/invoiceSettings',
  ],
  [
    'webhooks.removeBackoff',
    (c) => c.webhooks.removeBackoff('1'),
    'POST',
    '/webhooks/1/removeBackoff',
  ],
];

// Métodos que não devolvem o JSON da API: sem corpo na resposta ou em PDF.
const pdfBytes = new Uint8Array(Buffer.from(JSON.stringify({ id: 'ok' })));
const answers = new Map<string, unknown>([
  ['accounts.deleteAccessToken', undefined],
  ['accounts.resendActivationLink', undefined],
  ['installments.paymentBook', pdfBytes],
  ['myAccount.queryAccountOpeningPermission', undefined],
  ['subscriptions.paymentBook', pdfBytes],
  ['webhooks.removeBackoff', undefined],
]);

describe('HTTP requests', () => {
  test.each(requests)('%s', async (...row) => {
    // Rest args: com parâmetros nomeados o jest injeta `done` nas linhas sem corpo.
    const [, call, method, url, expectedBody] = row;
    const answer = await call(createClient());
    expect(answer).toEqual(
      answers.has(row[0]) ? answers.get(row[0]) : { id: 'ok' },
    );
    expect(received).toEqual({ method, url, body: expectedBody });
  });

  test('covers every public client method', () => {
    const client = createClient();
    const methods = Object.entries(client)
      .filter(([, api]) => api !== null && typeof api === 'object')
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

  test('keeps expirationDate string and rejects a Date without mutating input', async () => {
    const params = { ...body, expirationDate: '2027-01-01 14:20:50' };
    await createClient().pixQrCodes.newStatic(params);
    expect(received.body).toMatchObject({
      expirationDate: '2027-01-01 14:20:50',
    });

    const date = new Date('2027-01-01T14:20:50Z');
    const invalidParams = { ...body, expirationDate: date };
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await expect(
      createClient().pixQrCodes.newStatic(invalidParams),
    ).rejects.toThrow(TypeError);
    jest.restoreAllMocks();
    expect(invalidParams.expirationDate).toBe(date);
  });

  test('leaves Buffer, URLSearchParams and custom toJSON objects untouched', async () => {
    const buffer = Buffer.from('binary');
    const params = new URLSearchParams({ dueDate: '2027-01-01' });
    class DecimalLike {
      constructor(private raw: number) {}
      toJSON() {
        return this.raw;
      }
    }
    const decimal = new DecimalLike(99.9);

    expect(serializeDates(buffer)).toBe(buffer);
    expect(serializeDates(params)).toBe(params);
    expect(serializeDates(decimal)).toBe(decimal);

    await createClient().payments.new({ ...body, value: decimal });
    expect(received.body).toMatchObject({ value: 99.9 });
  });

  test('rejects an invalid Date', async () => {
    await expect(sentDueDate(new Date('invalid'))).rejects.toThrow(RangeError);
  });
});

describe('errors', () => {
  const apiKey = '$aact_secret_key';
  const secrets = [apiKey, '4111111111111111', '987', '24971563792'];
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

  const createLoggingClient = (options: AsaasOptions = {}) =>
    new AsaasClient(apiKey, { baseUrl, printError: true, ...options });

  const payWithCard = (client: AsaasClient) =>
    client.payments.new({
      ...body,
      creditCard: { number: '4111111111111111', ccv: '987' },
      creditCardHolderInfo: { cpfCnpj: '24971563792' },
    });

  const failureOf = async (call: Promise<unknown>): Promise<AsaasError> => {
    const error = await call.then(
      () => null,
      (reason) => reason,
    );
    expect(error).toBeInstanceOf(AsaasError);
    return error;
  };

  /** Tudo que alguém veria ao inspecionar, serializar ou logar o erro. */
  const expectNoSecrets = (error: AsaasError) => {
    const everything = [
      logged,
      inspect(error, { depth: null, showHidden: true, getters: true }),
      JSON.stringify(error),
      error.stack,
    ].join('\n');
    for (const secret of secrets) expect(everything).not.toContain(secret);
    expect(error.cause).toBeUndefined();
  };

  test('carries the API answer and nothing about the request', async () => {
    const errors = [
      { code: 'invalid_value', description: 'Valor inválido.' },
      { code: 'invalid_dueDate', description: 'Data inválida.' },
    ];
    reply = { status: 400, body: { errors } };

    const error = await failureOf(payWithCard(createLoggingClient()));

    const details = {
      message: 'Valor inválido. Data inválida.',
      code: 'invalid_value',
      method: 'POST',
      url: '/payments',
      status: 400,
      errors,
    };
    expect(error).toMatchObject({ name: 'AsaasError', ...details });
    expect(console.error).toHaveBeenCalledWith(
      'Erro ao criar a cobrança:',
      details,
    );
    expectNoSecrets(error);
  });

  test('is silent by default', async () => {
    reply = { status: 400, body: { errors: [] } };
    await failureOf(payWithCard(createClient(apiKey)));
    expect(console.error).not.toHaveBeenCalled();
  });

  test('leaves the query out, which may have personal data', async () => {
    reply = { status: 400, body: { errors: [] } };
    const error = await failureOf(
      createLoggingClient().customers.list({ cpfCnpj: '24971563792' }),
    );
    expect(error.url).toBe('/customers');
    expectNoSecrets(error);
  });

  test.each(requests)('%s never exposes the API key', async (...row) => {
    reply = { status: 401, body: { errors: [] } };

    const error = await failureOf(row[1](createLoggingClient()));

    expect(error.status).toBe(401);
    expect(logged).toContain('401');
    expectNoSecrets(error);
  });

  test('has the system code when there is no response', async () => {
    // Uma porta que acabou de ser liberada: ninguém está escutando nela.
    const closed = createServer();
    await new Promise<void>((done) => closed.listen(0, '127.0.0.1', done));
    const { port } = closed.address() as AddressInfo;
    await new Promise((done) => closed.close(done));

    const client = createLoggingClient({ baseUrl: `http://127.0.0.1:${port}` });
    const error = await failureOf(payWithCard(client));
    expect(error).toMatchObject({ code: 'ECONNREFUSED', status: undefined });
    expectNoSecrets(error);
  });

  test('does not leak an API key that is not a valid header', async () => {
    const client = new AsaasClient(`${apiKey}\u0000`, { baseUrl });
    const error = await failureOf(payWithCard(client));
    expect(error.code).toBe('INVALID_HEADER');
    expectNoSecrets(error);
  });

  test('does not show the API key when the client is inspected', () => {
    const client = createLoggingClient();
    expect(
      inspect(client, { depth: null, showHidden: true }) +
        JSON.stringify(client),
    ).not.toContain(apiKey);
  });

  test.each([
    ['an HTML page', 502, '<html></html>', undefined],
    ['a body that is not an object', 500, 'null', undefined],
    ['HTML with status 200', 200, '<html></html>', 'INVALID_RESPONSE'],
  ])('handles %s', async (_, status, raw, code) => {
    const client = createLoggingClient({
      fetch: async () => new Response(raw, { status }),
      maxRetries: 0,
    });
    const error = await failureOf(client.finance.balance());
    expect(error).toMatchObject({ status, code, errors: [] });
  });
});
