# Migrating from 1.x to 2.0.0

Method names did not change: `payments.new`, `customers.list` and all the others are still there. What changed is how errors arrive, the runtime requirements and a set of types that did not match the API.

Update, run your type check and use the sections below for each error. The changes the compiler does **not** catch are marked with ⚠️; read those first.

- [Requirements and package](#requirements-and-package)
- [Errors](#errors)
- [Requests](#requests)
- [Methods](#methods)
- [Types](#types)

## Requirements and package

### Node.js 18 or later

The SDK now uses the native `fetch` and has no runtime dependencies. In 1.x it used axios.

### Only `asaas` can be imported

The package declares `exports`, with ESM and CommonJS entries. Deep imports stop working.

```ts
// Before
import { IAsaasPayment } from 'asaas/dist/types/AsaasTypes';

// After
import { IAsaasPayment } from 'asaas';
```

### ⚠️ Mocks and interceptors of axios no longer apply

`jest.mock('axios')`, `nock` versions without `fetch` support and global axios interceptors no longer see the requests. Pass your own `fetch`:

```ts
// Before
jest.mock('axios');

// After
const asaas = new AsaasClient('key', {
  fetch: async () => Response.json({ id: 'cus_1' }),
});
```

### ⚠️ `HTTP_PROXY` and `HTTPS_PROXY` are not read automatically

axios read these variables; the native `fetch` does not by default. If you depend on a proxy, pass a `fetch` that uses it, for example with [undici](https://undici.nodejs.org):

```ts
import { EnvHttpProxyAgent, fetch as undiciFetch } from 'undici';

const dispatcher = new EnvHttpProxyAgent();
const asaas = new AsaasClient(process.env.ASAAS_API_KEY!, {
  fetch: ((url: string, init: object) =>
    undiciFetch(url, { ...init, dispatcher })) as unknown as typeof fetch,
});
```

Uploads need the `FormData` of the same undici, so test them if you use this option.

## Errors

### ⚠️ Failures throw `AsaasError` instead of `AxiosError`

`error.response`, `error.config` and `error.isAxiosError` no longer exist. Code such as `error.response?.data` does not break: it silently becomes `undefined`.

```ts
// Before
try {
  await asaas.payments.new(payment);
} catch (error) {
  if (axios.isAxiosError(error)) {
    console.log(error.response?.status, error.response?.data.errors);
  }
}

// After
try {
  await asaas.payments.new(payment);
} catch (error) {
  if (error instanceof AsaasError) {
    console.log(error.status, error.errors);
  }
}
```

| 1.x | 2.0.0 |
| :-- | :-- |
| `error.response?.status` | `error.status` |
| `error.response?.data.errors` | `error.errors` (always an array) |
| `error.response?.data.errors[0].code` | `error.code` |
| `error.code` without a response (`ECONNABORTED`, `ECONNREFUSED`…) | `error.code` (`TIMEOUT`, `NETWORK_ERROR` or the system code) |
| `error.config.method`, `error.config.url` | `error.method`, `error.url` (path only, without the query) |
| `error.response?.headers['ratelimit-reset']` | `error.retryAfter`, in seconds |

`error.message` is now the description returned by the API, when there is one. The API key, the headers, the query and the request body are not in the error, so it is safe to log.

### ⚠️ Errors are no longer printed by default

```ts
// Before: printed unless you passed printError: false
new AsaasClient(key);

// After: to keep printing
new AsaasClient(key, { printError: true });
```

## Requests

### ⚠️ Requests time out after 60 seconds

There was no limit in 1.x. Change it with `timeout`, in milliseconds; `0` turns it off. After a timeout on a write you cannot know whether the API processed it: look the charge up by `externalReference` before trying again.

### Ids are encoded in the URL

In 1.x an id went into the URL as it was, so `payments.getById('../customers/1')` reached another resource. Ids are now encoded, and an empty one throws a `TypeError` before any request. Nothing changes for ids returned by the API.

### ⚠️ Queries are retried after a 429 or a network failure

A `GET` is tried up to 2 more times, waiting for `RateLimit-Reset` (or `Retry-After` when `RateLimit-Reset` is absent). Creating, updating and deleting are never retried. If you already have your own retry, turn this one off:

```ts
new AsaasClient(key, { maxRetries: 0 });
```

## Methods

### `list` methods return a promise you can also iterate

`await` still returns the same page. The return type is now `AsaasList`, which only matters if you declared it or replaced the method in a test.

```ts
const page = await asaas.payments.list({ limit: 100 }); // unchanged

for await (const payment of asaas.payments.list({ limit: 100 })) {
  // every payment, in as many requests as needed
}
```

### `installments.paymentBook` returns the PDF

It was typed as a bank slip, but the API answers with a PDF, which 1.x corrupted by decoding it as text.

```ts
// Before
const { identificationField } = await asaas.installments.paymentBook(id);

// After
const pdf = await asaas.installments.paymentBook(id); // Uint8Array
await writeFile('book.pdf', pdf);
```

### `installments.refund` returns the installment

It was typed as a payment. It also accepts `{ value }` for a partial refund.

### `myAccount.updatePaymentCheckoutConfig` sends a file

The API expects `multipart/form-data`. The logo is now the file itself and the three colors are required.

```ts
// Before
await asaas.myAccount.updatePaymentCheckoutConfig({ logoFile: 'logo.png' });

// After
await asaas.myAccount.updatePaymentCheckoutConfig({
  logoBackgroundColor: '#FFFFFF',
  infoBackgroundColor: '#FFFFFF',
  fontColor: '#000000',
  logoFile: {
    content: await readFile('logo.png'),
    fileName: 'logo.png',
    contentType: 'image/png',
  },
});
```

The response has `logoUrl` and no longer declares `logoFile`.

### ⚠️ `parseWebhookPayload` validates known events

In 1.x any string starting with a known prefix (such as `PAYMENT_UNKNOWN`) was accepted. Now only the 116 documented webhook events and 6 Pix Credit events are accepted; unknown or malformed payloads return `null`.

## Types

Request and response types now come from the API documentation. The exported names are the same. `AsaasSchemas` and `AsaasQueries` give access to every documented schema.

### ⚠️ Response dates are `string`

The API always returned strings; the types said `Date`. This affects `dateCreated`, `dueDate`, `originalDueDate` and `confirmedDate` of payments, `dateCreated` of installments and `expirationDate` of the Pix QR Code. In JavaScript nothing changes. In TypeScript:

```ts
// Before: compiled, and failed at runtime
payment.dueDate?.getTime();

// After
if (payment.dueDate) new Date(payment.dueDate).getTime();
```

Dates you **send** still accept `string` or `Date`, except `expirationDate` (which is a date-time without offset and throws a `TypeError` if passed a `Date` — pass a `YYYY-MM-DD HH:mm:ss` string).

### Fields that can be `null`

```ts
// Before
invoice.pdfUrl.startsWith('https');

// After
invoice.pdfUrl?.startsWith('https');
```

| Type | Fields that now include `null` |
| :-- | :-- |
| `IInvoiceResponse` | `statusDescription`, `pdfUrl`, `xmlUrl`, `rpsSerie`, `rpsNumber`, `number`, `validationCode`, `estimatedTaxesDescription`, `installment`, `externalReference`, `municipalServiceId` |
| `ITransferResponse` | `description`, `failReason`, `transactionReceiptUrl`, `externalReference`, `bankAccount` |
| `IAccountResponse` | `tradingName`, `phone`, `mobilePhone`, `complement`, `companyType`, `birthDate`, `site`, `incomeValue`, `incomeRange` (the last two may also be absent) |
| `ICommercialInfoResponse` | `denialReason`, `companyName`, `companyType`, `phone`, `mobilePhone`, `site`, `complement`, `incomeRange` |
| `IBillResponse` | `paymentDate`, `companyName`, `externalReference` |
| `IAsaasPaymentResponse` | `subscription`, `installment`, `description`, `externalReference`, `confirmedDate`, `nossoNumero`, `bankSlipUrl` |
| `ISubscription` | `description`, `paymentLink` |
| `IAsaasPaymentInstallment` | `description`, `paymentLink` |

### Values limited to the ones the API accepts

`billingType`, `status`, `cycle`, `personType` and similar fields were `string`. A literal in the call still compiles; a variable inferred as `string` does not.

```ts
// Before
const payment = { customer, billingType: 'PIX', value: 10, dueDate };
await asaas.payments.new(payment);

// After
const payment: IAsaasPayment = { customer, billingType: 'PIX', value: 10, dueDate };
await asaas.payments.new(payment);
```

### Card data is required

`CreditCard` and `CreditCardHolderInfo` declared every field as optional. Now only `addressComplement` and `mobilePhone` are, and `addressComplement` no longer accepts `null`: omit it.

### Transfers and Pix transactions

- `ITransferResponse` no longer declares `pixAddressKey` and `pixAddressKeyType`: the key is in `bankAccount.pixAddressKey`.
- `IBankAccountResponse.ispb` is now `bank.ispb`.
- `IPixTransaction` follows the documented response of Pix transactions. `IPixTransactionDetails` is an alias of it.
- `ISubscriptionPayment` is now the same as `IAsaasPaymentResponse`, with amounts as `number`.

### Removed

| Removed | Use |
| :-- | :-- |
| `authorizedOnly`, in payments | `authorizeOnly`. ⚠️ The old name is not in the API documentation. In JavaScript it is still sent as is, so check your code: the charge may not be a pre-authorization. |
| `effectiveDate[ge]` and `effectiveDate[le]`, in `invoices.list` | `effectiveDate[Ge]` and `effectiveDate[Le]` |
| `PhoneRechargeWebhook.PHONE_RECHARGE_PENDING`, `_CANCELLED`, `_CONFIRMED` and `_REFUNDED` | The same names with the `MOBILE_` prefix |
| `updatePayment`, in the invoice response | Nothing: it exists only in the request |
