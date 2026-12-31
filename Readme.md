<div align="center">

# Asaas SDK para Node.js

**SDK não oficial em TypeScript/JavaScript para a [API de Pagamentos do Asaas](https://docs.asaas.com/).**

[![npm version](https://img.shields.io/npm/v/asaas.svg)](https://www.npmjs.com/package/asaas)
[![CI](https://github.com/eduardobernardo/asaas/actions/workflows/ci.yml/badge.svg)](https://github.com/eduardobernardo/asaas/actions/workflows/ci.yml)
[![Node.js >= 18](https://img.shields.io/node/v/asaas.svg)](https://nodejs.org)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)
[![License: ISC](https://img.shields.io/badge/license-ISC-blue.svg)](LICENSE)

[Instalação](#instalação) · [Início Rápido](#início-rápido) · [Referência da API (220 métodos)](docs/API.md) · [Migração 1.x → 2.0](MIGRATION.md)

</div>

---

## Destaques

- **Cobertura completa da API:** todas as **219 operações** documentadas no portal do Asaas (32 recursos, 220 métodos) e os **116 eventos de webhook** configuráveis (além dos 6 eventos de crédito Pix).
- **Zero dependências de runtime:** usa `fetch`, `FormData` e `Blob` nativos do Node.js 18+.
- **TypeScript de ponta a ponta:** tipos gerados diretamente da especificação OpenAPI do Asaas, distribuído em **ESM** (`import`) e **CommonJS** (`require`).
- **Erros seguros por padrão:** falhas lançam `AsaasError`, que nunca expõe API key, headers, query params ou corpo da requisição (nem via `cause`).
- **Paginação assíncrona:** `await` devolve uma página; `for await` percorre todas as páginas sob demanda.
- **Retries seguros e timeout:** consultas (`GET`) repetem em `429` ou falha de rede respeitando `RateLimit-Reset` / `Retry-After`; escritas (`POST`, `PUT`, `DELETE`) nunca são repetidas automaticamente.

> **Atualizando da versão 1.x?** Leia o guia completo em [MIGRATION.md](MIGRATION.md) com todas as mudanças e exemplos de antes e depois.

## Instalação

Requer **Node.js 18 ou superior**.

```bash
npm install asaas
# ou
pnpm add asaas
# ou
yarn add asaas
```

Suporte nativo a **ESM** e **CommonJS**:

```ts
import { AsaasClient } from 'asaas';
// ou
const { AsaasClient } = require('asaas');
```

## Início Rápido

Obtenha sua chave de API em [Configurações → Integrações](https://www.asaas.com/config/index?tab=pushNotification) (ou no [painel Sandbox](https://sandbox.asaas.com/)).

```ts
import { AsaasClient } from 'asaas';

const asaas = new AsaasClient(process.env.ASAAS_API_KEY!, {
  sandbox: true, // usa https://api-sandbox.asaas.com/v3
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

const qrCode = await asaas.payments.getPixQrCode(payment.id);
console.log(qrCode.payload);
```

### Opções do `AsaasClient`

```ts
const asaas = new AsaasClient(process.env.ASAAS_API_KEY!, {
  sandbox: false,
  baseUrl: 'https://api.asaas.com/v3',
  sandboxUrl: 'https://api-sandbox.asaas.com/v3',
  userAgent: 'minha-app/1.0.0',
  printError: false,
  timeout: 60_000,
  maxRetries: 2,
  maxRetryDelay: 60_000,
  fetch: customFetch,
});
```

| Opção | Padrão | Descrição |
| :-- | :-- | :-- |
| `sandbox` | `false` | Direciona as chamadas para o ambiente sandbox do Asaas. |
| `baseUrl` | `https://api.asaas.com/v3` | URL base customizada para produção. |
| `sandboxUrl` | `https://api-sandbox.asaas.com/v3` | URL base customizada quando `sandbox: true`. |
| `userAgent` | `npm/asaas` | Valor do header `User-Agent`. |
| `printError` | `false` | Registra erros sanitizados no `console.error`. |
| `timeout` | `60000` | Tempo limite por tentativa em ms (`0` desativa). |
| `maxRetries` | `2` | Máximo de repetições em `GET` para `429` ou erro de rede. |
| `maxRetryDelay` | `60000` | Espera máxima entre tentativas em ms; esperas maiores falham na hora. |
| `fetch` | `fetch` global | Implementação customizada de `fetch` (ex.: proxy com `undici` ou testes). |

## Conceitos Essenciais

### Tratamento de Erros (`AsaasError`)

Qualquer falha de API, rede ou timeout lança uma instância de `AsaasError`:

```ts
import { AsaasClient, AsaasError } from 'asaas';

try {
  await asaas.payments.getById('pay_123');
} catch (error) {
  if (error instanceof AsaasError) {
    console.error({
      message: error.message,
      status: error.status,         // Status HTTP, ou undefined sem resposta
      code: error.code,             // Código da API ou TIMEOUT / NETWORK_ERROR / ECONNREFUSED
      errors: error.errors,         // [{ code, description }] devolvidos pelo Asaas
      retryAfter: error.retryAfter, // Segundos até liberar o rate limit, quando informado
      method: error.method,
      url: error.url,               // Caminho da requisição sem query string
    });
  }
}
```

A API key, os headers, a query e o corpo da requisição nunca entram no objeto de erro — é seguro logar o `AsaasError` diretamente.

### Timeout e Retries

- Cada tentativa tem timeout padrão de **60 segundos** (`timeout`).
- Somente requisições **`GET`** são repetidas (até `maxRetries` vezes) em caso de `429`, timeout ou erro de rede, respeitando `RateLimit-Reset` e `Retry-After`. Se a espera informada ultrapassar `maxRetryDelay` (como em cotas de 12 horas), o erro é lançado imediatamente.
- Requisições de escrita (`POST`, `PUT`, `DELETE`) **nunca** são repetidas automaticamente para evitar cobranças ou transferências duplicadas. Em caso de timeout, consulte pelo `externalReference` antes de reenviar.

### Paginação (`await` e `for await`)

Todos os métodos de listagem retornam um `AsaasList`:

```ts
// Uma página (compatível com a 1.x)
const page = await asaas.payments.list({ status: 'PENDING', limit: 100 });
console.log(page.totalCount, page.data);

// Itera automaticamente por todas as páginas sob demanda
for await (const payment of asaas.payments.list({ status: 'PENDING', limit: 100 })) {
  console.log(payment.id);
}
```

### Datas

Campos de data de entrada aceitam string `YYYY-MM-DD` ou `Date`:

```ts
await asaas.payments.new({
  customer: 'cus_123abcde456',
  billingType: 'PIX',
  value: 100,
  dueDate: '2027-01-15', // ou new Date('2027-01-15')
});
```

Um `Date` é convertido usando o dia em **UTC**, independente do fuso do servidor (`new Date('2027-01-15')` e meia-noite local no Brasil enviam `'2027-01-15'`). Como `new Date()` após 21h em Brasília já corresponde ao dia seguinte em UTC, passe uma string quando quiser "hoje".

Já `expirationDate` é data e hora sem offset: passe sempre uma string no formato `YYYY-MM-DD HH:mm:ss` (passar um `Date` lança `TypeError` para evitar deslocamento silencioso de fuso).

### Upload de Arquivos e PDFs

Uploads `multipart/form-data` aceitam `{ content, fileName, contentType }` com `Buffer` ou `Uint8Array`:

```ts
import { readFile, writeFile } from 'node:fs/promises';

await asaas.payments.uploadDocument('pay_123', {
  type: 'INVOICE',
  availableAfterPayment: false,
  file: {
    content: await readFile('nota.pdf'),
    fileName: 'nota.pdf',
    contentType: 'application/pdf',
  },
});

// Carnês em PDF retornam Uint8Array
const pdf = await asaas.installments.paymentBook('ins_123');
await writeFile('carne.pdf', pdf);
```

### Webhooks

`parseWebhookPayload` tipa o corpo recebido no seu endpoint para todos os 116 eventos da API e os 6 eventos de crédito Pix, retornando `null` para eventos desconhecidos ou payloads inválidos. A função não valida o header `asaas-access-token`.

```ts
import { parseWebhookPayload } from 'asaas';

const webhook = parseWebhookPayload(request.body);

if (webhook?.event === 'PAYMENT_RECEIVED') {
  console.log(webhook.payment.id, webhook.payment.value);
}
```

## Exemplos de Uso

### Checkout

```ts
const checkout = await asaas.checkouts.create({
  billingTypes: ['CREDIT_CARD', 'PIX'],
  chargeTypes: ['DETACHED'],
  minutesToExpire: 60,
  callback: {
    successUrl: 'https://exemplo.com/sucesso',
    cancelUrl: 'https://exemplo.com/cancelado',
  },
  items: [{ name: 'Camiseta', quantity: 1, value: 100, imageBase64: '...' }],
});
```

### Pix (Chaves, QR Codes e Pix Automático)

```ts
// Criar chave aleatória e QR Code estático
const key = await asaas.pixAddressKeys.create();
const qr = await asaas.pixQrCodes.newStatic({
  addressKey: key.key,
  value: 100,
  expirationDate: '2027-01-15 18:00:00',
});

// Decodificar e pagar um QR Code
const decoded = await asaas.pixQrCodes.decode({ payload: qr.payload! });
await asaas.pixQrCodes.pay({ qrCode: { payload: decoded.payload! }, value: 100 });

// Autorização de Pix Automático
const authorization = await asaas.pixAutomatic.createAuthorization({
  customerId: 'cus_123abcde456',
  contractId: 'CONTRATO-123',
  frequency: 'MONTHLY',
  startDate: '2027-02-01',
  value: 100,
  immediateQrCode: { originalValue: 100, expirationSeconds: 3600 },
});
```

### Links de Pagamento

```ts
import { readFile } from 'node:fs/promises';

const link = await asaas.paymentLinks.create({
  name: 'Livros',
  billingType: 'UNDEFINED',
  chargeType: 'DETACHED',
  value: 50,
  dueDateLimitDays: 10,
});

await asaas.paymentLinks.addImage(link.id, {
  image: await readFile('capa.png'),
  fileName: 'capa.png',
  contentType: 'image/png',
  main: true,
});
```

### Cartão de Crédito (Tokenização e Pré-Autorização)

```ts
const { creditCardToken } = await asaas.creditCards.tokenize({
  customer: 'cus_123abcde456',
  creditCard,
  creditCardHolderInfo,
  remoteIp: '203.0.113.10', // IP do comprador, não do seu servidor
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

### Financeiro e Ações de Sandbox

```ts
const { balance } = await asaas.finance.balance();
const received = await asaas.finance.paymentStatistics({ status: 'RECEIVED' });

// Confirmar pagamento direto no sandbox
await asaas.sandbox.confirmPayment(payment.id);
```

## Recursos Suportados

Todos os **32 recursos** e **220 métodos** (cobrindo **219/219** operações da [documentação oficial do Asaas](https://docs.asaas.com/reference)). Veja a lista completa de assinaturas e endpoints em **[docs/API.md](docs/API.md)**.

| Propriedade | Área da API | Referência no SDK |
| :-- | :-- | :-- |
| `asaas.customers` | Clientes | [7 métodos](docs/API.md#asaascustomers) |
| `asaas.payments` | Cobranças, Estornos e Documentos | [27 métodos](docs/API.md#asaaspayments) |
| `asaas.leanPayments` | Cobranças com dados resumidos | [10 métodos](docs/API.md#asaasleanpayments) |
| `asaas.installments` | Parcelamentos e Carnê | [9 métodos](docs/API.md#asaasinstallments) |
| `asaas.subscriptions` | Assinaturas | [13 métodos](docs/API.md#asaassubscriptions) |
| `asaas.checkouts` | Checkout | [2 métodos](docs/API.md#asaascheckouts) |
| `asaas.paymentLinks` | Links de Pagamento e Imagens | [11 métodos](docs/API.md#asaaspaymentlinks) |
| `asaas.creditCards` | Tokenização e Pré-Autorização | [3 métodos](docs/API.md#asaascreditcards) |
| `asaas.pixAddressKeys` | Chaves Pix | [6 métodos](docs/API.md#asaaspixaddresskeys) |
| `asaas.pixQrCodes` | QR Codes Pix (Estático, Decode e Pagar) | [4 métodos](docs/API.md#asaaspixqrcodes) |
| `asaas.pixTransactions` | Transações Pix | [3 métodos](docs/API.md#asaaspixtransactions) |
| `asaas.pixAutomatic` | Pix Automático | [7 métodos](docs/API.md#asaaspixautomatic) |
| `asaas.pixRecurring` | Pix Recorrente | [5 métodos](docs/API.md#asaaspixrecurring) |
| `asaas.transfers` | Transferências | [5 métodos](docs/API.md#asaastransfers) |
| `asaas.bill` | Pagamento de Contas | [5 métodos](docs/API.md#asaasbill) |
| `asaas.mobilePhoneRecharges` | Recargas de Celular | [5 métodos](docs/API.md#asaasmobilephonerecharges) |
| `asaas.anticipations` | Antecipações | [8 métodos](docs/API.md#asaasanticipations) |
| `asaas.chargebacks` | Chargebacks | [3 métodos](docs/API.md#asaaschargebacks) |
| `asaas.paymentDunnings` | Negativações | [9 métodos](docs/API.md#asaaspaymentdunnings) |
| `asaas.splits` | Splits | [4 métodos](docs/API.md#asaassplits) |
| `asaas.escrow` | Conta Escrow | [6 métodos](docs/API.md#asaasescrow) |
| `asaas.creditBureauReports` | Consulta Serasa | [3 métodos](docs/API.md#asaascreditbureaureports) |
| `asaas.financialTransactions` | Extrato Financeiro | [1 método](docs/API.md#asaasfinancialtransactions) |
| `asaas.finance` | Saldo e Estatísticas Financeiras | [3 métodos](docs/API.md#asaasfinance) |
| `asaas.invoices` | Notas Fiscais (NFS-e) | [6 métodos](docs/API.md#asaasinvoices) |
| `asaas.fiscalInfo` | Informações Fiscais | [12 métodos](docs/API.md#asaasfiscalinfo) |
| `asaas.notifications` | Notificações de Clientes | [2 métodos](docs/API.md#asaasnotifications) |
| `asaas.webhooks` | Configurações de Webhooks | [6 métodos](docs/API.md#asaaswebhooks) |
| `asaas.myAccount` | Informações e Personalização da Conta | [11 métodos](docs/API.md#asaasmyaccount) |
| `asaas.accounts` | Subcontas (White Label) | [9 métodos](docs/API.md#asaasaccounts) |
| `asaas.accountDocuments` | Documentos White Label | [5 métodos](docs/API.md#asaasaccountdocuments) |
| `asaas.sandbox` | Ações em Sandbox | [10 métodos](docs/API.md#asaassandbox) |

## Desenvolvimento e Spec OpenAPI

O Asaas não publica um único arquivo OpenAPI, então `spec/asaas-openapi.json` é montado a partir das definições embutidas em cada página da [referência oficial](https://docs.asaas.com/reference). Ele serve apenas para desenvolvimento e não entra no pacote npm.

```bash
pnpm install
pnpm test            # suíte Jest (640 testes)
pnpm test:scripts    # testes dos scripts de spec e geração de tipos
pnpm build           # gera dist/ (CJS + ESM + declarações .d.ts/.d.mts)
pnpm test:package    # empacota e valida tipos strict + ESM/CJS offline
pnpm spec:sync       # baixa a referência do Asaas e atualiza spec/asaas-openapi.json
pnpm spec:report     # mostra diff da API, cobertura do SDK e eventos de webhook
pnpm types:generate  # regenera src/types/generated a partir da spec (CI checa com types:check)
```

Toda segunda-feira o workflow `Spec sync` executa `spec:sync`, `types:generate` e `spec:report`, abrindo ou atualizando automaticamente um PR na branch `bot/spec-sync` caso a API mude. Para ativá-lo, habilite **Settings → Actions → General → Allow GitHub Actions to create and approve pull requests**.

## Contribuindo

Issues e pull requests são bem-vindos! Antes de abrir um PR:

1. Rode `pnpm test`, `pnpm test:scripts`, `pnpm types:check` e `pnpm test:package`.
2. Siga o padrão [Conventional Commits](https://www.conventionalcommits.org/) nas mensagens de commit (verificado via Husky/commitlint).
3. Não edite `src/types/generated/` manualmente — altere a spec e rode `pnpm types:generate`.

## Autor e Licença

- Mantido por [Eduardo Matheus Bernardo Silva](https://github.com/eduardobernardo/) — [Idxcode](https://idxcode.com.br)
- Distribuído sob licença [ISC](LICENSE).
