# Unofficial Asaas Payment Gateway SDK
### ❗SDK and documentation under development.

A simple sdk made to abstract most of the Asaas payment gateway api requests.

last update: 30/12/2026 (2.0.0)

**Coming from 1.x? Read [MIGRATION.md](MIGRATION.md).** Main changes:
- **Coverage:** all 219 operations in the API reference. See [Features](#features).
- **Errors:** failures throw `AsaasError`, which never carries the API key nor the request body. See [Errors](#errors).
- **Pagination:** `for await` goes through every page of a `list`. See [Pagination](#pagination).
- **Retries and timeout:** queries are retried after a 429 or a network failure; writes never are. See [Timeout and retries](#timeout-and-retries).
- **Types:** generated from the API documentation, with the values and `null`s the API returns.
- **Package:** ESM and CommonJS, no runtime dependencies, Node.js 18 or later.

## Author

- [Eduardo Matheus Bernardo Silva](https://github.com/eduardobernardo/)
- [Idxcode](https://idxcode.com.br)


## Reference

 - [Asaas API Manual](https://docs.asaas.com/)

 ## Features
 - [x] Customers [(Clientes)](https://docs.asaas.com/reference/criar-novo-cliente)
 - [x] Payments [(Cobranças)](https://docs.asaas.com/reference/criar-nova-cobranca)
 - [x] Notifications [(Notificações)](https://docs.asaas.com/reference/atualizar-notificacao-existente)
 - [x] Installments [(Parcelamentos)](https://docs.asaas.com/reference/repurar-um-unico-parcelamento)
 - [x] Subscriptions [(Assinaturas)](https://docs.asaas.com/reference/criar-nova-assinatura)
 - [x] Pix [(Pix)](https://docs.asaas.com/reference/criar-uma-chave)
 - [x] Pix Transactions [(Transações Pix)](https://docs.asaas.com/reference/pagar-um-qrcode)
 - [x] Payment Links [(Link de pagamentos)](https://docs.asaas.com/reference/criar-um-link-de-pagamentos)
 - [x] Pix Automatic [(Pix Automático)](https://docs.asaas.com/reference/criar-uma-autorizacao-pix-automatico)
 - [x] Checkout [(Checkout)](https://docs.asaas.com/reference/criar-novo-checkout)
 - [x] Credit Card [(Cartão de crédito)](https://docs.asaas.com/reference/tokenizacao-de-cartao-de-credito)
 - [x] Transfers [(Transferências)](https://docs.asaas.com/reference/transferir-para-conta-de-outra-instituicao-ou-chave-pix)
 - [x] Anticipations [(Antecipações)](https://docs.asaas.com/reference/solicitar-antecipacao)
 - [x] Payment Dunnings [(Negativações)](https://docs.asaas.com/reference/criar-uma-negativacao)
 - [x] Bill [(Pagamento de contas)](https://docs.asaas.com/reference/criar-um-pagamento-de-conta)
 - [x] Mobile Phone Recharges [(Recargas de celular)](https://docs.asaas.com/reference/solicitar-recarga)
 - [x] Credit Bureau Report [(Consulta Serasa)](https://docs.asaas.com/reference/realizar-consulta)
 - [x] Financial Transactions [(Extrato)](https://docs.asaas.com/reference/recuperar-extrato)
 - [x] Finance [(Informações financeiras)](https://docs.asaas.com/reference/recuperar-saldo-da-conta)
 - [x] My Account [(Informações e personalização da conta)](https://docs.asaas.com/reference/recuperar-dados-comerciais)
 - [x] Invoices [(Notas fiscais)](https://docs.asaas.com/reference/agendar-nota-fiscal)
 - [x] Fiscal Info [(Informações fiscais)](https://docs.asaas.com/reference/listar-configuracoes-municipais)
 - [x] Webhooks [(Configurações de Webhooks)](https://docs.asaas.com/reference/criar-novo-webhook)
 - [x] Accounts [(Subcontas Asaas)](https://docs.asaas.com/reference/criar-subconta)
 - [x] Documents [(Envio de documentos White Label)](https://docs.asaas.com/reference/verificar-documentos-pendentes)
 - [x] Payment documents, splits and chargebacks: `payments`, `splits` and `chargebacks`
 - [x] Payments with summarized data: `leanPayments`
 - [x] Recurring Pix: `pixRecurring`
 - [x] Escrow Account: `escrow`
 - [x] Sandbox actions: `sandbox`

## API Spec
Asaas does not publish a single OpenAPI file, so `spec/asaas-openapi.json` is assembled from the definitions embedded in each page of the [reference](https://docs.asaas.com/reference). It is used for development only and is not part of the npm package.

- `pnpm spec:sync` downloads the reference and rewrites the file. The output is sorted: no diff means no change in the API.
- `pnpm spec:report` prints what changed since the committed version, the SDK coverage by area, divergent verbs and webhook events missing from the SDK.
- `pnpm types:generate` rewrites `src/types/generated` from the spec. Never edit that directory by hand: CI runs `pnpm types:check` and fails if it is out of date.

Every Monday the `Spec sync` workflow runs all of them and, if something changed, opens or updates a pull request from `bot/spec-sync`. A new spec overwrites that branch, so do not build on it. The repository must allow GitHub Actions to create pull requests (Settings > Actions > General), and CI does not start by itself on those pull requests: close and reopen them to run it.

## SDK Documentation

### Get Start
Import the package and instantitate a new Client:
```javascript
import { AsaasClient } from 'asaas';

const asaas = new AsaasClient(process.env.ASAAS_API_KEY);
```

### Authentication
Every request to the Asaas API needs an API Key, which must be passed as the first parameter in the constructor. To obtain your API Key, access the [Integration Tab in the Account Settings area](https://www.asaas.com/config/index?tab=pushNotification).

Optionally you can set base url, enable sandbox mode and set sandbox mode base url.

```javascript
import { AsaasClient } from 'asaas';

//Instantiate a new client
const asaas = new AsaasClient(process.env.ASAAS_API_KEY, {
  //baseUrl?: string (default: https://api.asaas.com/v3);
  //sandbox?: boolean;
  //sandboxUrl?: string (default: https://api-sandbox.asaas.com/v3);
  //printError?: boolean (default: false); // Logs failures to the console
  //timeout?: number (default: 60000); // Per attempt, in ms. 0 turns it off
  //maxRetries?: number (default: 2); // Only for queries (GET)
  //maxRetryDelay?: number (default: 60000); // Longest wait between attempts, in ms
  //fetch?: typeof fetch; // Replaces the global fetch, for example to use a proxy
});
```

### Sandbox Mode
To enable Sandbox Mode, pass to the client's constructor, as the second parameter, an object with `sandbox` information as `true`. The default sandbox URL is `https://api-sandbox.asaas.com/v3`

```javascript
import { AsaasClient } from 'asaas';

const asaas = new AsaasClient(process.env.ASAAS_API_KEY, {
  sandbox: true,
  //sandboxUrl?: string (default: https://api-sandbox.asaas.com/v3);
  //baseUrl?: string (default: https://api.asaas.com/v3);
});
```

### Errors
Every failure throws an `AsaasError`:

```javascript
import { AsaasClient, AsaasError } from 'asaas';

try {
  await asaas.payments.getById('pay_123');
} catch (error) {
  if (error instanceof AsaasError) {
    error.status; // 404, or undefined when there was no response
    error.code; // The API code, or TIMEOUT, NETWORK_ERROR, ECONNREFUSED...
    error.errors; // [{ code, description }], as returned by the API
    error.retryAfter; // Seconds until the rate limit resets, when informed
  }
}
```

It also has `method` and `url` (the path, without the query). The API key, the headers and the request body are never in the error, so it is safe to log. Pass `printError: true` to have the SDK log failures with `console.error`.

### Timeout and retries
Each attempt has 60 seconds (`timeout`). A query (`GET`) that gets a 429 or a network failure is tried up to 2 more times (`maxRetries`), waiting for the `RateLimit-Reset` informed by the API. If the wait is longer than `maxRetryDelay`, as in the 12-hour quota, the error is thrown at once.

Requests that create, change or delete something are **never** retried by the SDK, because that could duplicate a charge or a transfer. A timeout does not mean the charge was not created: send an `externalReference` and look it up before trying again.

### Pagination
`await` returns one page. `for await` goes through all items from the `offset` on, requesting each page only when needed:

```javascript
const page = await asaas.payments.list({ status: 'PENDING', limit: 100 });
console.log(page.totalCount, page.data);

for await (const payment of asaas.payments.list({ status: 'PENDING', limit: 100 })) {
  console.log(payment.id);
}
```

### Files
Files are sent as `{ content, fileName, contentType }`, where `content` is a `Buffer` or `Uint8Array`:

```javascript
import { readFile, writeFile } from 'node:fs/promises';

await asaas.payments.uploadDocument('pay_123', {
  type: 'INVOICE',
  availableAfterPayment: false,
  file: {
    content: await readFile('invoice.pdf'),
    fileName: 'invoice.pdf',
    contentType: 'application/pdf'
  }
});

// PDFs are returned as Uint8Array
await writeFile('book.pdf', await asaas.installments.paymentBook('ins_123'));
```

### Dates
The API expects dates as `YYYY-MM-DD`. Date inputs accept a string in this format or a `Date`:

```javascript
await asaas.payments.new({
  customer: 'cus_123abcde456',
  billingType: 'PIX',
  value: 100,
  dueDate: '2027-01-01' // or new Date('2027-01-01')
});
```

A `Date` is converted using its day in **UTC**, regardless of the server time zone. `new Date('2027-01-01')` is always sent as `2027-01-01`, and so is midnight in Brazil (`new Date(2027, 0, 1)`). The exception is the current time: from 21:00 in Brasília, `new Date()` is already the next day in UTC. When you need "today", pass a string.

`expirationDate` is a date and time: pass a string as `YYYY-MM-DD HH:mm:ss` (passing a `Date` throws a `TypeError` to avoid time zone mismatches).

### Webhook events
`parseWebhookPayload` types the body received in your webhook, or returns `null` for an unknown event. It does not validate the payload nor the `asaas-access-token` header.

```javascript
import { parseWebhookPayload } from 'asaas';

const webhook = parseWebhookPayload(request.body);

if (webhook?.event === 'PAYMENT_RECEIVED') {
  console.log(webhook.payment.id);
}
```

### Checkout

```javascript
const checkout = await asaas.checkouts.create({
  billingTypes: ['CREDIT_CARD', 'PIX'],
  chargeTypes: ['DETACHED'],
  minutesToExpire: 60,
  callback: {
    successUrl: 'https://example.com/success',
    cancelUrl: 'https://example.com/cancel'
  },
  items: [{ name: 'T-shirt', quantity: 1, value: 100, imageBase64: '...' }]
});
```

### Pix Automatic

```javascript
const authorization = await asaas.pixAutomatic.createAuthorization({
  customerId: 'cus_123abcde456',
  contractId: 'CONTRACT-123',
  frequency: 'MONTHLY',
  startDate: '2027-02-01',
  value: 100,
  immediateQrCode: { originalValue: 100, expirationSeconds: 3600 }
});

// After the PIX_AUTOMATIC_RECURRING_AUTHORIZATION_ACTIVATED event:
await asaas.payments.new({
  customer: 'cus_123abcde456',
  billingType: 'PIX',
  value: 100,
  dueDate: '2027-02-10',
  pixAutomaticAuthorizationId: authorization.id
});
```

### Pix keys and QR Codes

```javascript
const key = await asaas.pixAddressKeys.create();

const decoded = await asaas.pixQrCodes.decode({ payload: '00020101...' });
await asaas.pixQrCodes.pay({
  qrCode: { payload: '00020101...' },
  value: 100
});
```

### Payment links

```javascript
import { readFile } from 'node:fs/promises';

const link = await asaas.paymentLinks.create({
  name: 'Books',
  billingType: 'UNDEFINED',
  chargeType: 'DETACHED',
  value: 50
});

await asaas.paymentLinks.addImage(link.id, {
  image: await readFile('cover.png'),
  fileName: 'cover.png',
  contentType: 'image/png',
  main: true
});
```

### Credit card
Tokenize a card to charge it later, or authorize an amount first and capture it afterwards.

```javascript
const { creditCardToken } = await asaas.creditCards.tokenize({
  customer: 'cus_123abcde456',
  creditCard,
  creditCardHolderInfo,
  remoteIp: '203.0.113.10' // The customer's IP, not your server's
});

const payment = await asaas.payments.new({
  customer: 'cus_123abcde456',
  billingType: 'CREDIT_CARD',
  value: 100,
  dueDate: '2027-01-01',
  creditCardToken,
  authorizeOnly: true
});
await asaas.payments.captureAuthorizedPayment(payment.id);
```

### Finance

```javascript
const { balance } = await asaas.finance.balance();
const received = await asaas.finance.paymentStatistics({ status: 'RECEIVED' });
```

### Customers

#### Return all customers
Returns customers. Filters can be applied, passing an object with the items allowed in the [official documentation](https://docs.asaas.com/reference/listar-clientes).

```javascript
import { AsaasClient } from 'asaas';

const asaas = new AsaasClient(process.env.ASAAS_API_KEY, {
  // sandbox: boolean;
  //sandboxUrl?: string (default: https://api-sandbox.asaas.com/v3);
  //baseUrl?: string (default: https://api.asaas.com/v3);
});

//It lists all registered customers and makes a filter by email.
await asaas.customers.list({
  email: "email@email.com"
});
```

| Parameter   | Type       | Description                           |
| :---------- | :--------- | :---------------------------------- |
| `name` | `string` | Filter by **Name**.|
| `email` | `string` | Filter by **Email**.|
| `cpfCnpj` | `string` | Filter by **CPF or CNPJ**.|
| `groupName` | `string` | Filter by **Group**.|
| `externalReference` | `string` | Filter by **External Reference**.|
| `offset` | `number` | Offset of search.|
| `limit` | `number` | Limit of results.|

#### Return customer by ID

```javascript
import { AsaasClient } from 'asaas';

const asaas = new AsaasClient(process.env.ASAAS_API_KEY, {
  // sandbox: boolean;
  //sandboxUrl?: string (default: https://api-sandbox.asaas.com/v3);
  //baseUrl?: string (default: https://api.asaas.com/v3);
});

//It returns a customer by ID.
await asaas.customers.getById("cus_123abcde456");
```

| Parameter   | Type       | Description                           |
| :---------- | :--------- | :------------------------------------------ |
| `id`      | `string` | **Required**. Customer ID |


### Payments

#### Return all payments
Returns payments. Filters can be applied, passing an object with the items allowed in the [official documentation](https://docs.asaas.com/reference/listar-cobrancas).

```javascript
import { AsaasClient } from 'asaas';

const asaas = new AsaasClient(process.env.ASAAS_API_KEY, {
  // sandbox: boolean;
  //sandboxUrl?: string (default: https://api-sandbox.asaas.com/v3);
  //baseUrl?: string (default: https://api.asaas.com/v3);
});

//It lists all registered payments and makes a filter by customer ID.
await asaas.payments.list({
  customer: "cus_123abcde456"
});
```

| Parameter   | Type       | Description                           |
| :---------- | :--------- | :---------------------------------- |
| `customer` | `string` | Filter by **Customer ID**.|
| `customerGroupName` | `string` | Filter by **Customer group name**.|
| `billingType` | `string` | Filter by **Billing Type**.|
| `status` | `string` | Filter by **Status**.|
| `subscription` | `string` | Filter by **Subscription ID**.|
| `installment` | `string` | Filter by **Installment ID**.|
| `externalReference` | `string` | Filter by **External Reference**.|
| `paymentDate` | `string` | Filter by **Payment date**.|
| `offset` | `number` | Offset of search.|
| `limit` | `number` | Limit of results.|
