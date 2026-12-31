# Migrando da 1.x para a 2.0.0

Os nomes dos métodos não mudaram: `payments.new`, `customers.list` e todos os demais continuam iguais. O que mudou foi como os erros são lançados, os requisitos de runtime e um conjunto de tipos que não correspondia à API real.

Atualize o pacote, rode o typecheck do seu projeto e use as seções abaixo para cada erro. As mudanças que o compilador **não** pega estão marcadas com ⚠️ — leia essas primeiro.

- [Requisitos e pacote](#requisitos-e-pacote)
- [Erros](#erros)
- [Requisições](#requisições)
- [Métodos](#métodos)
- [Tipos](#tipos)

## Requisitos e pacote

### Node.js 18 ou superior

O SDK agora usa o `fetch` nativo e não possui dependências de runtime. Na 1.x ele usava `axios`.

### Apenas `asaas` pode ser importado

O pacote declara `exports` com entradas ESM e CommonJS. Imports profundos deixam de funcionar:

```ts
// Antes
import { IAsaasPayment } from 'asaas/dist/types/AsaasTypes';

// Depois
import { IAsaasPayment } from 'asaas';
```

### ⚠️ Mocks e interceptors do `axios` não se aplicam mais

`jest.mock('axios')`, versões do `nock` sem suporte a `fetch` e interceptors globais do axios não enxergam mais as requisições. Passe seu próprio `fetch`:

```ts
// Antes
jest.mock('axios');

// Depois
const asaas = new AsaasClient('key', {
  fetch: async () => Response.json({ id: 'cus_1' }),
});
```

### ⚠️ `HTTP_PROXY` e `HTTPS_PROXY` não são lidos automaticamente

O `axios` lia essas variáveis; o `fetch` nativo não faz isso por padrão. Se você depende de proxy, passe um `fetch` configurado — por exemplo com [undici](https://undici.nodejs.org):

```ts
import { EnvHttpProxyAgent, fetch as undiciFetch } from 'undici';

const dispatcher = new EnvHttpProxyAgent();
const asaas = new AsaasClient(process.env.ASAAS_API_KEY!, {
  fetch: ((url: string, init: object) =>
    undiciFetch(url, { ...init, dispatcher })) as unknown as typeof fetch,
});
```

Uploads precisam do `FormData` do mesmo `undici`, então teste esse fluxo caso use essa opção.

## Erros

### ⚠️ Falhas lançam `AsaasError` em vez de `AxiosError`

`error.response`, `error.config` e `error.isAxiosError` não existem mais. Código como `error.response?.data` não quebra em tempo de compilação: ele passa a retornar `undefined` silenciosamente.

```ts
// Antes
try {
  await asaas.payments.new(payment);
} catch (error) {
  if (axios.isAxiosError(error)) {
    console.log(error.response?.status, error.response?.data.errors);
  }
}

// Depois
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
| `error.response?.data.errors` | `error.errors` (sempre um array) |
| `error.response?.data.errors[0].code` | `error.code` |
| `error.code` sem resposta (`ECONNABORTED`, `ECONNREFUSED`…) | `error.code` (`TIMEOUT`, `NETWORK_ERROR` ou código do sistema) |
| `error.config.method`, `error.config.url` | `error.method`, `error.url` (apenas o caminho, sem query string) |
| `error.response?.headers['ratelimit-reset']` | `error.retryAfter`, em segundos |

`error.message` agora traz a descrição retornada pela API, quando existir. A API key, os headers, a query e o corpo da requisição nunca entram no erro, então é seguro logá-lo.

### ⚠️ Erros não são mais impressos no console por padrão

```ts
// Antes: imprimia, a menos que passasse printError: false
new AsaasClient(key);

// Depois: para continuar imprimindo
new AsaasClient(key, { printError: true });
```

## Requisições

### ⚠️ Requisições têm timeout de 60 segundos

Não havia limite na 1.x. Ajuste com `timeout`, em milissegundos; `0` desativa. Após um timeout em uma escrita, não há como saber se a API processou a operação: consulte a cobrança pelo `externalReference` antes de tentar novamente.

### IDs são codificados na URL

Na 1.x, o id entrava cru na URL — `payments.getById('../customers/1')` alcançava outro recurso. Agora os ids são codificados com `encodeURIComponent`, e um id vazio ou inválido (`.` / `..`) rejeita com `TypeError` antes de qualquer requisição. Nada muda para ids devolvidos pela API.

### ⚠️ Consultas (`GET`) repetem em 429 ou falha de rede

Um `GET` é repetido até 2 vezes por padrão, aguardando `RateLimit-Reset` (ou `Retry-After` quando `RateLimit-Reset` não vier). Criações, atualizações e remoções nunca são repetidas. Se você já possui lógica própria de retry, desative com:

```ts
new AsaasClient(key, { maxRetries: 0 });
```

## Métodos

### Métodos `list` retornam uma promise que também é iterável

O `await` continua retornando a mesma página. O tipo de retorno agora é `AsaasList`, o que só importa se você declarou o tipo explicitamente ou substituiu o método em testes.

```ts
const page = await asaas.payments.list({ limit: 100 }); // inalterado

for await (const payment of asaas.payments.list({ limit: 100 })) {
  // todas as cobranças, em quantas requisições forem necessárias
}
```

### `installments.paymentBook` retorna os bytes do PDF

Antes estava tipado como boleto, mas a API devolve um PDF — que a 1.x corrompia ao decodificar como texto.

```ts
// Antes
const { identificationField } = await asaas.installments.paymentBook(id);

// Depois
const pdf = await asaas.installments.paymentBook(id); // Uint8Array
await writeFile('carne.pdf', pdf);
```

### `installments.refund` retorna o parcelamento

Antes estava tipado como uma cobrança. Agora também aceita `{ value }` para estorno parcial.

### `myAccount.updatePaymentCheckoutConfig` envia arquivo via `multipart/form-data`

O logo agora é enviado como arquivo (`IAsaasFile`) e as três cores são obrigatórias:

```ts
// Antes
await asaas.myAccount.updatePaymentCheckoutConfig({ logoFile: 'logo.png' });

// Depois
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

A resposta traz `logoUrl` e não declara mais `logoFile`.

### ⚠️ `parseWebhookPayload` valida eventos conhecidos

Na 1.x qualquer string começando com um prefixo conhecido (como `PAYMENT_UNKNOWN`) era aceita. Agora apenas os 116 eventos documentados da API e os 6 eventos de crédito Pix são aceitos; eventos desconhecidos ou payloads inválidos retornam `null`.

## Tipos

Os tipos de entrada e saída agora são gerados diretamente da documentação da API. Os nomes exportados continuam iguais, e `AsaasSchemas` e `AsaasQueries` expõem todos os schemas documentados.

### ⚠️ Datas nas respostas agora são `string`

A API sempre retornou strings, mas os tipos da 1.x declaravam `Date`. Isso afeta `dateCreated`, `dueDate`, `originalDueDate` e `confirmedDate` em cobranças, `dateCreated` em parcelamentos e `expirationDate` no QR Code Pix. Em JavaScript nada muda. Em TypeScript:

```ts
// Antes: compilava e falhava em runtime
payment.dueDate?.getTime();

// Depois
if (payment.dueDate) new Date(payment.dueDate).getTime();
```

Datas **enviadas** continuam aceitando `string` ou `Date`, exceto `expirationDate` (que é data e hora sem offset e lança `TypeError` se receber `Date` — passe uma string `YYYY-MM-DD HH:mm:ss`).

### Campos que podem ser `null`

```ts
// Antes
invoice.pdfUrl.startsWith('https');

// Depois
invoice.pdfUrl?.startsWith('https');
```

| Tipo | Campos que agora incluem `null` |
| :-- | :-- |
| `IInvoiceResponse` | `statusDescription`, `pdfUrl`, `xmlUrl`, `rpsSerie`, `rpsNumber`, `number`, `validationCode`, `estimatedTaxesDescription`, `installment`, `externalReference`, `municipalServiceId` |
| `ITransferResponse` | `description`, `failReason`, `transactionReceiptUrl`, `externalReference`, `bankAccount` |
| `IAccountResponse` | `tradingName`, `phone`, `mobilePhone`, `complement`, `companyType`, `birthDate`, `site`, `incomeValue`, `incomeRange` (os dois últimos também podem vir ausentes) |
| `ICommercialInfoResponse` | `denialReason`, `companyName`, `companyType`, `phone`, `mobilePhone`, `site`, `complement`, `incomeRange` |
| `IBillResponse` | `paymentDate`, `companyName`, `externalReference` |
| `IAsaasPaymentResponse` | `subscription`, `installment`, `description`, `externalReference`, `confirmedDate`, `nossoNumero`, `bankSlipUrl` |
| `ISubscription` | `description`, `paymentLink` |
| `IAsaasPaymentInstallment` | `description`, `paymentLink` |

### Valores restritos ao que a API aceita

Campos como `billingType`, `status`, `cycle` e `personType` antes eram `string`. Um literal direto na chamada continua compilando; uma variável inferida como `string` não compila mais:

```ts
// Antes
const payment = { customer, billingType: 'PIX', value: 10, dueDate };
await asaas.payments.new(payment);

// Depois
const payment: IAsaasPayment = { customer, billingType: 'PIX', value: 10, dueDate };
await asaas.payments.new(payment);
```

### Dados do cartão são obrigatórios

`CreditCard` e `CreditCardHolderInfo` declaravam todos os campos como opcionais. Agora apenas `addressComplement` e `mobilePhone` são opcionais, e `addressComplement` não aceita mais `null` (omita o campo).

### Transferências e transações Pix

- `ITransferResponse` não declara mais `pixAddressKey` e `pixAddressKeyType`: a chave está em `bankAccount.pixAddressKey`.
- `IBankAccountResponse.ispb` agora está em `bank.ispb`.
- `IPixTransaction` segue a resposta documentada das transações Pix (`IPixTransactionDetails` é um alias).
- `ISubscriptionPayment` agora é igual a `IAsaasPaymentResponse`, com valores numéricos (`number`).

### Removidos

| Removido | Use |
| :-- | :-- |
| `authorizedOnly`, em cobranças | `authorizeOnly`. ⚠️ O nome antigo não existe na documentação da API. Em JavaScript ele continua sendo enviado como veio, então revise seu código: a cobrança pode não ser uma pré-autorização. |
| `effectiveDate[ge]` e `effectiveDate[le]`, em `invoices.list` | `effectiveDate[Ge]` e `effectiveDate[Le]` |
| `PhoneRechargeWebhook.PHONE_RECHARGE_PENDING`, `_CANCELLED`, `_CONFIRMED` e `_REFUNDED` | Os mesmos nomes com o prefixo `MOBILE_` |
| `updatePayment`, na resposta de nota fiscal | Nada: o campo só existe na requisição |
