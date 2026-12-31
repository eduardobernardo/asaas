# Asaas SDK for Node.js

Unofficial TypeScript/JavaScript SDK for the [Asaas Payment Gateway API](https://docs.asaas.com/).

- **Complete API coverage:** all 219 operations and 116 configurable webhook events from the Asaas API reference (plus Pix Credit events).
- **Zero runtime dependencies:** built on native `fetch`, `FormData`, and `Blob` (Node.js 18+).
- **TypeScript-first:** types generated directly from the Asaas OpenAPI specification, shipping both ESM and CommonJS.
- **Safe errors:** failures throw `AsaasError` without ever exposing the API key, headers, query parameters, or request body.
- **Async pagination & safe retries:** `for await` iterates across pages automatically; `GET` requests retry on `429` and transient network failures, while writes are never retried.

> **Upgrading from 1.x?** Read [MIGRATION.md](MIGRATION.md) for all breaking changes and before/after examples.

## Installation

Requires **Node.js 18 or later**.

```bash
npm install asaas
# or
pnpm add asaas
# or
yarn add asaas
```

Both ESM (`import`) and CommonJS (`require`) are supported out of the box:

```ts
import { AsaasClient } from 'asaas';
// or
const { AsaasClient } = require('asaas');
```

## Quick Start

Obtain your API key in the [Asaas Integration Settings](https://www.asaas.com/config/index?tab=pushNotification) (or the [Sandbox panel](https://sandbox.asaas.com/)).

```ts
import { AsaasClient } from 'asaas';

const asaas = new AsaasClient(process.env.ASAAS_API_KEY!, {
  sandbox: true, // uses https://api-sandbox.asaas.com/v3
});

const customer = await asaas.customers.new({
  name: 'Maria Silva',
  cpfCnpj: '24971563792',
});

const payment = await asaas.payments.new({
  customer: customer.id,
  billingType: 'PIX',
  value: 100,
  dueDate: '2027-01-15',
});
```

### Client Options

```ts
const asaas = new AsaasClient(process.env.ASAAS_API_KEY!, {
  sandbox: false,
  baseUrl: 'https://api.asaas.com/v3',
  sandboxUrl: 'https://api-sandbox.asaas.com/v3',
  userAgent: 'my-app/1.0.0',
  printError: false,
  timeout: 60_000,
  maxRetries: 2,
  maxRetryDelay: 60_000,
  fetch: customFetch,
});
```

| Option | Default | Description |
| :-- | :-- | :-- |
| `sandbox` | `false` | Routes requests to the Asaas sandbox environment. |
| `baseUrl` | `https://api.asaas.com/v3` | Custom production base URL. |
| `sandboxUrl` | `https://api-sandbox.asaas.com/v3` | Custom sandbox base URL when `sandbox: true`. |
| `userAgent` | `npm/asaas` | Custom `User-Agent` header. |
| `printError` | `false` | Logs sanitized failures to `console.error`. |
| `timeout` | `60000` | Per-attempt timeout in ms (`0` disables it). |
| `maxRetries` | `2` | Maximum retries for `GET` requests on `429` or network errors. |
| `maxRetryDelay` | `60000` | Longest retry wait in ms; longer waits fail immediately. |
| `fetch` | Global `fetch` | Custom `fetch` implementation (e.g., for proxies or tests). |

## Core Concepts

### Errors

Every API or network failure throws an `AsaasError`:

```ts
import { AsaasClient, AsaasError } from 'asaas';

try {
  await asaas.payments.getById('pay_123');
} catch (error) {
  if (error instanceof AsaasError) {
    console.error({
      message: error.message,
      status: error.status,       // HTTP status, or undefined on network/timeout errors
      code: error.code,           // API error code, or TIMEOUT / NETWORK_ERROR / ECONNREFUSED
      errors: error.errors,       // [{ code, description }] returned by Asaas
      retryAfter: error.retryAfter, // Seconds until rate limit resets, when provided
      method: error.method,
      url: error.url,             // Request path without query string
    });
  }
}
```

The API key, headers, query string, and request body are never attached to `AsaasError` (nor via `cause`), so it is safe to log.

### Timeout and Retries

- Each attempt times out after `60s` (`timeout`).
- Only `GET` requests are retried (up to `maxRetries` times) on `429` or transient network/timeout failures, respecting `RateLimit-Reset` / `Retry-After` headers. If the requested wait exceeds `maxRetryDelay` (e.g., a 12-hour quota), the error is thrown immediately.
- `POST`, `PUT`, and `DELETE` requests are **never** retried automatically so charges and transfers cannot be duplicated. Always pass an `externalReference` and query before retrying after a timeout.

### Pagination

Every `list` method returns an `AsaasList`: `await` returns a single page, while `for await` fetches subsequent pages on demand:

```ts
// Single page
const page = await asaas.payments.list({ status: 'PENDING', limit: 100 });
console.log(page.totalCount, page.data);

// Stream every page automatically
for await (const payment of asaas.payments.list({ status: 'PENDING', limit: 100 })) {
  console.log(payment.id);
}
```

### Dates

Date inputs accept either a `YYYY-MM-DD` string or a `Date`:

```ts
await asaas.payments.new({
  customer: 'cus_123abcde456',
  billingType: 'PIX',
  value: 100,
  dueDate: '2027-01-15', // or new Date('2027-01-15')
});
```

A `Date` is serialized using its **UTC calendar day**, regardless of server time zone (`new Date('2027-01-15')` and local midnight in Brazil both send `'2027-01-15'`). Because `new Date()` is already the next UTC day after 21:00 in Brasília, pass a string when you mean "today".

`expirationDate` is a date and time without offset: pass a string formatted as `YYYY-MM-DD HH:mm:ss` (passing a `Date` throws a `TypeError` to avoid time zone mismatches).

### Files and PDFs

Multipart uploads take `{ content, fileName, contentType }` where `content` is a `Buffer` or `Uint8Array`:

```ts
import { readFile, writeFile } from 'node:fs/promises';

await asaas.payments.uploadDocument('pay_123', {
  type: 'INVOICE',
  availableAfterPayment: false,
  file: {
    content: await readFile('invoice.pdf'),
    fileName: 'invoice.pdf',
    contentType: 'application/pdf',
  },
});

// Binary PDF endpoints return Uint8Array
const pdf = await asaas.installments.paymentBook('ins_123');
await writeFile('book.pdf', pdf);
```

### Webhook Events

`parseWebhookPayload` narrows the received webhook body across all 116 documented API events and 6 Pix Credit events, returning `null` for unknown or malformed payloads. It does not validate the `asaas-access-token` header.

```ts
import { parseWebhookPayload } from 'asaas';

const webhook = parseWebhookPayload(request.body);

if (webhook?.event === 'PAYMENT_RECEIVED') {
  console.log(webhook.payment.id);
}
```

## Usage Examples

### Checkout

```ts
const checkout = await asaas.checkouts.create({
  billingTypes: ['CREDIT_CARD', 'PIX'],
  chargeTypes: ['DETACHED'],
  minutesToExpire: 60,
  callback: {
    successUrl: 'https://example.com/success',
    cancelUrl: 'https://example.com/cancel',
  },
  items: [{ name: 'T-shirt', quantity: 1, value: 100, imageBase64: '...' }],
});
```

### Pix Keys, QR Codes and Pix Automatic

```ts
// Random Pix key and static QR Code
const key = await asaas.pixAddressKeys.create();
const qr = await asaas.pixQrCodes.newStatic({
  addressKey: key.key,
  value: 100,
  expirationDate: '2027-01-15 18:00:00',
});

// Decode and pay a QR Code
const decoded = await asaas.pixQrCodes.decode({ payload: qr.payload! });
await asaas.pixQrCodes.pay({ qrCode: { payload: decoded.payload! }, value: 100 });

// Pix Automatic authorization
const authorization = await asaas.pixAutomatic.createAuthorization({
  customerId: 'cus_123abcde456',
  contractId: 'CONTRACT-123',
  frequency: 'MONTHLY',
  startDate: '2027-02-01',
  value: 100,
  immediateQrCode: { originalValue: 100, expirationSeconds: 3600 },
});
```

### Payment Links

```ts
import { readFile } from 'node:fs/promises';

const link = await asaas.paymentLinks.create({
  name: 'Books',
  billingType: 'UNDEFINED',
  chargeType: 'DETACHED',
  value: 50,
  dueDateLimitDays: 10,
});

await asaas.paymentLinks.addImage(link.id, {
  image: await readFile('cover.png'),
  fileName: 'cover.png',
  contentType: 'image/png',
  main: true,
});
```

### Credit Card (Tokenization and Pre-Authorization)

```ts
const { creditCardToken } = await asaas.creditCards.tokenize({
  customer: 'cus_123abcde456',
  creditCard,
  creditCardHolderInfo,
  remoteIp: '203.0.113.10', // The customer's IP, not your server's
});

const payment = await asaas.payments.new({
  customer: 'cus_123abcde456',
  billingType: 'CREDIT_CARD',
  value: 100,
  dueDate: '2027-01-15',
  creditCardToken,
  authorizeOnly: true,
});

await asaas.payments.captureAuthorizedPayment(payment.id);
```

### Finance and Sandbox Helpers

```ts
const { balance } = await asaas.finance.balance();
const received = await asaas.finance.paymentStatistics({ status: 'RECEIVED' });

// Confirm a sandbox payment without waiting for manual action
await asaas.sandbox.confirmPayment(payment.id);
```

## Resources

All 32 client namespaces cover **219/219** operations from the [Asaas API Reference](https://docs.asaas.com/reference):

| Client Property | Asaas API Area |
| :-- | :-- |
| `asaas.customers` | [Customers](https://docs.asaas.com/reference/criar-novo-cliente) |
| `asaas.payments` | [Payments, Refunds & Documents](https://docs.asaas.com/reference/criar-nova-cobranca) |
| `asaas.leanPayments` | Payments with summarized data |
| `asaas.installments` | [Installments & Payment Book](https://docs.asaas.com/reference/repurar-um-unico-parcelamento) |
| `asaas.subscriptions` | [Subscriptions](https://docs.asaas.com/reference/criar-nova-assinatura) |
| `asaas.checkouts` | [Checkout](https://docs.asaas.com/reference/criar-novo-checkout) |
| `asaas.paymentLinks` | [Payment Links & Images](https://docs.asaas.com/reference/criar-um-link-de-pagamentos) |
| `asaas.creditCards` | [Credit Card Tokenization & Pre-Authorization](https://docs.asaas.com/reference/tokenizacao-de-cartao-de-credito) |
| `asaas.pixAddressKeys` | [Pix Address Keys](https://docs.asaas.com/reference/criar-uma-chave) |
| `asaas.pixQrCodes` | [Pix QR Codes (Static, Decode & Pay)](https://docs.asaas.com/reference/pagar-um-qrcode) |
| `asaas.pixTransactions` | [Pix Transactions](https://docs.asaas.com/reference/recuperar-uma-unica-transacao-pix) |
| `asaas.pixAutomatic` | [Pix Automatic](https://docs.asaas.com/reference/criar-uma-autorizacao-pix-automatico) |
| `asaas.pixRecurring` | Recurring Pix |
| `asaas.transfers` | [Transfers](https://docs.asaas.com/reference/transferir-para-conta-de-outra-instituicao-ou-chave-pix) |
| `asaas.bill` | [Bill Payments](https://docs.asaas.com/reference/criar-um-pagamento-de-conta) |
| `asaas.mobilePhoneRecharges` | [Mobile Phone Recharges](https://docs.asaas.com/reference/solicitar-recarga) |
| `asaas.anticipations` | [Anticipations](https://docs.asaas.com/reference/solicitar-antecipacao) |
| `asaas.chargebacks` | Chargebacks |
| `asaas.paymentDunnings` | [Payment Dunnings](https://docs.asaas.com/reference/criar-uma-negativacao) |
| `asaas.splits` | Splits |
| `asaas.escrow` | Escrow Account |
| `asaas.creditBureauReports` | [Credit Bureau Report (Serasa)](https://docs.asaas.com/reference/realizar-consulta) |
| `asaas.financialTransactions` | [Financial Transactions (Statement)](https://docs.asaas.com/reference/recuperar-extrato) |
| `asaas.finance` | [Finance & Statistics](https://docs.asaas.com/reference/recuperar-saldo-da-conta) |
| `asaas.invoices` | [Invoices (NFS-e)](https://docs.asaas.com/reference/agendar-nota-fiscal) |
| `asaas.fiscalInfo` | [Fiscal Info](https://docs.asaas.com/reference/listar-configuracoes-municipais) |
| `asaas.notifications` | [Customer Notifications](https://docs.asaas.com/reference/atualizar-notificacao-existente) |
| `asaas.webhooks` | [Webhooks](https://docs.asaas.com/reference/criar-novo-webhook) |
| `asaas.myAccount` | [My Account](https://docs.asaas.com/reference/recuperar-dados-comerciais) |
| `asaas.accounts` | [Subaccounts (White Label)](https://docs.asaas.com/reference/criar-subconta) |
| `asaas.accountDocuments` | [White Label Account Documents](https://docs.asaas.com/reference/verificar-documentos-pendentes) |
| `asaas.sandbox` | Sandbox Actions |

## Development & API Spec

Asaas does not publish a single OpenAPI file, so `spec/asaas-openapi.json` is assembled from the definitions embedded in each page of the [reference](https://docs.asaas.com/reference). It is used for development only and is not included in the npm package.

- `pnpm spec:sync` — downloads the reference and rewrites `spec/asaas-openapi.json` deterministically.
- `pnpm spec:report` — reports API changes, SDK coverage by area, divergent HTTP verbs, and webhook event coverage.
- `pnpm types:generate` — regenerates `src/types/generated` from the spec (CI enforces `pnpm types:check`).
- `pnpm test` / `pnpm test:scripts` / `pnpm test:package` — runs unit tests, script tests, and offline tarball/ESM/CJS type checks.

Every Monday the `Spec sync` workflow runs `spec:sync`, `types:generate`, and `spec:report`, opening or updating a pull request from `bot/spec-sync` when the API changes. Enable **Settings → Actions → General → Allow GitHub Actions to create and approve pull requests** for the workflow to open PRs automatically.

## Author & License

- [Eduardo Matheus Bernardo Silva](https://github.com/eduardobernardo/) — [Idxcode](https://idxcode.com.br)
- Licensed under [ISC](LICENSE).
