# Referência da API do SDK

Referência completa dos **32 recursos** e **220 métodos** expostos pelo `AsaasClient` (cobrindo **219/219** operações da API oficial do Asaas).

- Métodos marcados com **`for await`** retornam `AsaasList<T>` (suportam `await` para uma página e `for await` para iterar todas as páginas).
- Métodos marcados com **`multipart`** enviam `multipart/form-data` com arquivos no formato `{ content, fileName, contentType }`.
- Métodos marcados com **`PDF`** retornam os bytes do arquivo como `Uint8Array`.
- Todos os `id`s interpolados na URL são codificados automaticamente com `encodeURIComponent` (`TypeError` se vazio ou inválido).

## Índice

- [`asaas.customers`](#asaascustomers) — Clientes (7)
- [`asaas.payments`](#asaaspayments) — Cobranças (27)
- [`asaas.installments`](#asaasinstallments) — Parcelamentos (9)
- [`asaas.subscriptions`](#asaassubscriptions) — Assinaturas (13)
- [`asaas.webhooks`](#asaaswebhooks) — Configurações de Webhooks (6)
- [`asaas.pixTransactions`](#asaaspixtransactions) — Transações Pix (3)
- [`asaas.pixQrCodes`](#asaaspixqrcodes) — Pix (4)
- [`asaas.invoices`](#asaasinvoices) — Notas fiscais (6)
- [`asaas.bill`](#asaasbill) — Pagamento de contas (5)
- [`asaas.transfers`](#asaastransfers) — Transferências (5)
- [`asaas.myAccount`](#asaasmyaccount) — Informações e personalização da conta (11)
- [`asaas.accounts`](#asaasaccounts) — Subcontas Asaas (9)
- [`asaas.checkouts`](#asaascheckouts) — Checkout (2)
- [`asaas.pixAutomatic`](#asaaspixautomatic) — Pix Automático (7)
- [`asaas.pixAddressKeys`](#asaaspixaddresskeys) — Pix (6)
- [`asaas.creditCards`](#asaascreditcards) — Cartão de crédito (3)
- [`asaas.paymentLinks`](#asaaspaymentlinks) — Link de pagamentos (11)
- [`asaas.finance`](#asaasfinance) — Informações financeiras (3)
- [`asaas.anticipations`](#asaasanticipations) — Antecipações (8)
- [`asaas.chargebacks`](#asaaschargebacks) — Chargeback (3)
- [`asaas.creditBureauReports`](#asaascreditbureaureports) — Consulta Serasa (3)
- [`asaas.notifications`](#asaasnotifications) — Notificações (2)
- [`asaas.financialTransactions`](#asaasfinancialtransactions) — Extrato (1)
- [`asaas.fiscalInfo`](#asaasfiscalinfo) — Informações fiscais (12)
- [`asaas.leanPayments`](#asaasleanpayments) — Cobranças com dados resumidos (10)
- [`asaas.mobilePhoneRecharges`](#asaasmobilephonerecharges) — Recargas de celular (5)
- [`asaas.accountDocuments`](#asaasaccountdocuments) — Envio de documentos White Label (5)
- [`asaas.paymentDunnings`](#asaaspaymentdunnings) — Negativações (9)
- [`asaas.splits`](#asaassplits) — Splits (4)
- [`asaas.pixRecurring`](#asaaspixrecurring) — Pix Recorrente (5)
- [`asaas.escrow`](#asaasescrow) — Conta Escrow (6)
- [`asaas.sandbox`](#asaassandbox) — Ações em sandbox (10)

## `asaas.customers`

**Clientes** · Classe: `CustomersAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `new(customerData)` | `POST /customers` | Criar novo cliente |
| `list(params?)` | `GET /customers` | Listar clientes · `for await` |
| `getById(id)` | `GET /customers/{id}` | Recuperar um único cliente |
| `delete(id)` | `DELETE /customers/{id}` | Remover cliente |
| `restore(id)` | `POST /customers/{id}/restore` | Restaurar cliente removido |
| `updateById(id, customerData)` | `POST /customers/{id}` | Atualizar cliente existente |
| `getNotifications(id, params?)` | `GET /customers/{id}/notifications` | Recuperar notificações de um cliente · `for await` |

## `asaas.payments`

**Cobranças** · Classe: `PaymentsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `new(paymentData)` | `POST /payments` | Criar nova cobrança |
| `list(params?)` | `GET /payments` | Listar cobranças · `for await` |
| `getById(id)` | `GET /payments/{id}` | Recuperar uma única cobrança |
| `delete(id)` | `DELETE /payments/{id}` | Excluir cobrança |
| `restore(id)` | `POST /payments/{id}/restore` | Restaurar cobrança removida |
| `updateById(id, paymentData)` | `POST /payments/{id}` | Atualizar cobrança existente |
| `refund(id, refundData)` | `POST /payments/{id}/refund` | Estornar cobrança |
| `getIdentificationField(id)` | `GET /payments/{id}/identificationField` | Obter linha digitável do boleto |
| `getPixQrCode(id)` | `GET /payments/{id}/pixQrCode` | Obter QR Code para pagamentos via Pix |
| `receiveInCash(id, paymentData)` | `POST /payments/{id}/receiveInCash` | Confirmar recebimento em dinheiro |
| `undoReceivedInCash(id)` | `POST /payments/{id}/undoReceivedInCash` | Desfazer confirmação de recebimento em dinheiro |
| `limits()` | `GET /payments/limits` | Recuperando limites de cobranças |
| `payWithCreditCard(id, params)` | `POST /payments/{id}/payWithCreditCard` | Pagar uma cobrança com cartão de crédito |
| `captureAuthorizedPayment(id)` | `POST /payments/{id}/captureAuthorizedPayment` | Capturar cobrança com Pré-Autorização |
| `status(id)` | `GET /payments/{id}/status` | Recuperar status de uma cobrança |
| `billingInfo(id)` | `GET /payments/{id}/billingInfo` | Recuperar informações de pagamento de uma cobrança |
| `payWithCard(id, params)` | `POST /payments/{id}/payWithCard` | Pagar uma cobrança com cartão |
| `simulate(params)` | `POST /payments/simulate` | Simulador de vendas |
| `viewingInfo(id)` | `GET /payments/{id}/viewingInfo` | Informações sobre visualização da cobrança |
| `listRefunds(id, params?)` | `GET /payments/{id}/refunds` | Listar estornos de uma cobrança · `for await` |
| `refundBankSlip(id)` | `POST /payments/{id}/bankSlip/refund` | Estornar boleto |
| `contractualEffectRestrictions(id, params?)` | `GET /payments/{id}/contractualEffectRestrictions` | Recuperar efeitos de contrato que estão bloqueando a antecipação de uma cobrança · `for await` |
| `listDocuments(id, params?)` | `GET /payments/{id}/documents` | Listar documentos de uma cobrança · `for await` |
| `uploadDocument(id, params)` | `POST /payments/{id}/documents` | Fazer upload de documentos da cobrança · `multipart` |
| `getDocumentById(id, documentId)` | `GET /payments/{id}/documents/{documentId}` | Recuperar um único documento da cobrança |
| `updateDocument(id, documentId, params)` | `PUT /payments/{id}/documents/{documentId}` | Atualizar definições de um documento da cobrança |
| `deleteDocument(id, documentId)` | `DELETE /payments/{id}/documents/{documentId}` | Excluir documento de uma cobrança |

## `asaas.installments`

**Parcelamentos** · Classe: `InstallmentsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `list(params?)` | `GET /installments` | Listar parcelamentos · `for await` |
| `getById(id)` | `GET /installments/{id}` | Recuperar um único parcelamento |
| `paymentBook(id, params?)` | `GET /installments/{id}/paymentBook` | Gerar carnê de parcelamento · `PDF` |
| `delete(id)` | `DELETE /installments/{id}` | Remover parcelamento |
| `refund(id, params?)` | `POST /installments/{id}/refund` | Estornar parcelamento |
| `create(params)` | `POST /installments` | Criar parcelamento |
| `getPayments(id, params?)` | `GET /installments/{id}/payments` | Listar cobranças de um parcelamento · `for await` |
| `deletePayments(id)` | `DELETE /installments/{id}/payments` | Cancelar cobranças de um parcelamento (pendentes e vencidas) |
| `updateSplits(id, params)` | `PUT /installments/{id}/splits` | Atualizar splits do parcelamento |

## `asaas.subscriptions`

**Assinaturas** · Classe: `SubscriptionsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `create(params?)` | `POST /subscriptions` | Criar nova assinatura |
| `list(params?)` | `GET /subscriptions` | Listar assinaturas · `for await` |
| `getById(id)` | `GET /subscriptions/{id}` | Recuperar uma única assinatura |
| `getPayments(id, params?)` | `GET /subscriptions/{id}/payments` | Listar cobranças de uma assinatura · `for await` |
| `delete(id)` | `DELETE /subscriptions/{id}` | Remover assinatura |
| `updateById(id, params?)` | `POST /subscriptions/{id}` | Atualizar assinatura existente |
| `updateCreditCard(id, params)` | `POST /subscriptions/{id}/updateCreditCard` | Atualiza o cartão de crédito sem efetuar cobrança |
| `paymentBook(id, params?)` | `GET /subscriptions/{id}/paymentBook` | Gerar carnê de assinatura · `PDF` |
| `getInvoices(id, params?)` | `GET /subscriptions/{id}/invoices` | Listar notas fiscais das cobranças de uma assinatura · `for await` |
| `invoiceSettings(id)` | `GET /subscriptions/{id}/invoiceSettings` | Recuperar configuração para emissão de notas fiscais |
| `createInvoiceSettings(id, params)` | `POST /subscriptions/{id}/invoiceSettings` | Criar configuração para emissão de Notas Fiscais |
| `updateInvoiceSettings(id, params)` | `PUT /subscriptions/{id}/invoiceSettings` | Atualizar configuração para emissão de Notas Fiscais |
| `deleteInvoiceSettings(id)` | `DELETE /subscriptions/{id}/invoiceSettings` | Remover configuração para emissão de Notas Fiscais |

## `asaas.webhooks`

**Configurações de Webhooks** · Classe: `WebhooksAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `create(params?)` | `POST /webhooks` | Criar novo webhook |
| `list(params?)` | `GET /webhooks` | Listar webhooks · `for await` |
| `getById(id)` | `GET /webhooks/{id}` | Recuperar um único webhook |
| `delete(id)` | `DELETE /webhooks/{id}` | Remover um webhook |
| `updateById(id, params?)` | `PUT /webhooks/{id}` | Atualizar webhook existente |
| `removeBackoff(id)` | `POST /webhooks/{id}/removeBackoff` | Remover penalização de webhook |

## `asaas.pixTransactions`

**Transações Pix** · Classe: `PixTransactionsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `list(params?)` | `GET /pix/transactions` | Listar transações · `for await` |
| `getById(id)` | `GET /pix/transactions/{id}` | Recuperar uma única transação |
| `cancel(id)` | `POST /pix/transactions/{id}/cancel` | Cancelar uma transação agendada |

## `asaas.pixQrCodes`

**Pix** · Classe: `PixQrCodesAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `newStatic(params?)` | `POST /pix/qrCodes/static` | Criar QR Code estático |
| `deleteStatic(id)` | `DELETE /pix/qrCodes/static/{id}` | Deletar QR Code estático |
| `decode(params)` | `POST /pix/qrCodes/decode` | Decodificar um QRCode para pagamento |
| `pay(params)` | `POST /pix/qrCodes/pay` | Pagar um QRCode |

## `asaas.invoices`

**Notas fiscais** · Classe: `InvoicesAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `create(params?)` | `POST /invoices` | Agendar nota fiscal |
| `list(params?)` | `GET /invoices` | Listar notas fiscais · `for await` |
| `getById(id)` | `GET /invoices/{id}` | Recuperar uma única nota fiscal |
| `updateById(id, params?)` | `POST /invoices/{id}` | Atualizar nota fiscal |
| `authorize(id)` | `POST /invoices/{id}/authorize` | Emitir uma nota fiscal |
| `cancel(id, params?)` | `POST /invoices/{id}/cancel` | Cancelar uma nota fiscal |

## `asaas.bill`

**Pagamento de contas** · Classe: `BillAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `create(params?)` | `POST /bill` | Criar um pagamento de conta |
| `list(params?)` | `GET /bill` | Listar pagamento de contas · `for await` |
| `simulate(params?)` | `POST /bill/simulate` | Simular um pagamento de conta |
| `getById(id)` | `GET /bill/{id}` | Recuperar um único pagamento de conta |
| `cancel(id)` | `POST /bill/{id}/cancel` | Cancelar pagamento de contas |

## `asaas.transfers`

**Transferências** · Classe: `TransfersAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `create(params?)` | `POST /transfers` | Transferir para conta de outra Instituição ou chave Pix |
| `list(params?)` | `GET /transfers` | Listar transferências · `for await` |
| `createInternal(params?)` | `POST /transfers/` | Transferir para conta de outra Instituição ou chave Pix |
| `getById(id)` | `GET /transfers/{id}` | Recuperar uma única transferência |
| `cancel(id)` | `POST /transfers/{id}/cancel` | Cancelar uma transferência |

## `asaas.myAccount`

**Informações e personalização da conta** · Classe: `MyAccountAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `commercialInfo()` | `GET /myAccount/commercialInfo` | Recuperar dados comerciais |
| `updateCommercialInfo(params?)` | `PUT /myAccount/commercialInfo` | Atualizar dados comerciais |
| `updatePaymentCheckoutConfig(params)` | `POST /myAccount/paymentCheckoutConfig` | Salvar personalização da fatura · `multipart` |
| `paymentCheckoutConfig()` | `GET /myAccount/paymentCheckoutConfig` | Recuperar configurações de personalização |
| `accountNumber()` | `GET /myAccount/accountNumber/` | Recuperar número de conta no Asaas |
| `fees()` | `GET /myAccount/fees` | Recuperar taxas da conta |
| `status()` | `GET /myAccount/status` | Consultar situação cadastral da conta |
| `walletIds()` | `GET /wallets` | Recuperar WalletId · `for await` |
| `delete(params?)` | `DELETE /myAccount/` | Excluir subconta White Label |
| `accountOpeningPermission()` | `GET /myAccount/accountOpeningPermission/` | Verificar situação da consulta ao BC Protege+ |
| `queryAccountOpeningPermission()` | `POST /myAccount/accountOpeningPermission/query` | Solicitar nova consulta ao BC Protege+ |

## `asaas.accounts`

**Subcontas Asaas** · Classe: `AccountsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `create(params?)` | `POST /accounts` | Criar subconta |
| `list(params?)` | `GET /accounts` | Listar subcontas · `for await` |
| `getById(id)` | `GET /accounts/{id}` | Recuperar uma única subconta |
| `delete(id)` | `DELETE /accounts/{id}` | Encerrar subconta não-BaaS |
| `resendActivationLink(id)` | `POST /accounts/{id}/resendActivationLink` | Reenviar link de ativação para subconta não-BaaS |
| `listAccessTokens(id)` | `GET /accounts/{id}/accessTokens` | Listar chaves de API de uma subconta |
| `createAccessToken(id, params)` | `POST /accounts/{id}/accessTokens` | Criar chave de API para uma subconta |
| `updateAccessToken(id, accessTokenId, params)` | `PUT /accounts/{id}/accessTokens/{accessTokenId}` | Atualizar chave de API de uma subconta |
| `deleteAccessToken(id, accessTokenId)` | `DELETE /accounts/{id}/accessTokens/{accessTokenId}` | Excluir chave de API de uma subconta |

## `asaas.checkouts`

**Checkout** · Classe: `CheckoutsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `create(params)` | `POST /checkouts` | Criar novo checkout |
| `cancel(id)` | `POST /checkouts/{id}/cancel` | Cancelar um checkout |

## `asaas.pixAutomatic`

**Pix Automático** · Classe: `PixAutomaticAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `createAuthorization(params)` | `POST /pix/automatic/authorizations` | Criar uma autorização |
| `listAuthorizations(params?)` | `GET /pix/automatic/authorizations` | Listar autorizações · `for await` |
| `getAuthorizationById(id)` | `GET /pix/automatic/authorizations/{id}` | Recuperar uma única autorização |
| `cancelAuthorization(id)` | `DELETE /pix/automatic/authorizations/{id}` | Cancelar uma autorização |
| `listPaymentInstructions(params?)` | `GET /pix/automatic/paymentInstructions` | Listar instruções de pagamento · `for await` |
| `getPaymentInstructionById(id)` | `GET /pix/automatic/paymentInstructions/{id}` | Recuperar uma única instrução de pagamento |
| `retryPaymentInstruction(id, params)` | `POST /pix/automatic/paymentInstructions/{id}/retries` | Criar retentativa de instrução de pagamento |

## `asaas.pixAddressKeys`

**Pix** · Classe: `PixAddressKeysAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `create(params?)` | `POST /pix/addressKeys` | Criar uma chave |
| `list(params?)` | `GET /pix/addressKeys` | Listar chaves · `for await` |
| `getById(id)` | `GET /pix/addressKeys/{id}` | Recuperar uma única chave |
| `delete(id)` | `DELETE /pix/addressKeys/{id}` | Remover chave |
| `getExternal(params)` | `GET /pix/addressKeys/external` | Consultar Chave Pix |
| `tokenBucket()` | `GET /pix/tokenBucket/addressKey` | Consulta de fichas disponíveis no balde |

## `asaas.creditCards`

**Cartão de crédito** · Classe: `CreditCardsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `tokenize(params)` | `POST /creditCard/tokenizeCreditCard` | Tokenização de cartão de crédito |
| `preAuthorizationConfig()` | `GET /creditCard/preAuthorization/config` | Recuperar configuração da pré-autorização |
| `updatePreAuthorizationConfig(params)` | `POST /creditCard/preAuthorization/config` | Salvar ou atualizar configuração da pré-autorização |

## `asaas.paymentLinks`

**Link de pagamentos** · Classe: `PaymentLinksAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `create(params)` | `POST /paymentLinks` | Criar um link de pagamentos |
| `list(params?)` | `GET /paymentLinks` | Listar links de pagamentos · `for await` |
| `getById(id)` | `GET /paymentLinks/{id}` | Recuperar um único link de pagamentos |
| `updateById(id, params)` | `PUT /paymentLinks/{id}` | Atualizar um link de pagamentos |
| `delete(id)` | `DELETE /paymentLinks/{id}` | Remover um link de pagamentos |
| `restore(id)` | `POST /paymentLinks/{id}/restore` | Restaurar um link de pagamentos |
| `addImage(id, { image, fileName, contentType, main })` | `POST /paymentLinks/{id}/images` | Adicionar uma imagem a um link de pagamentos · `multipart` |
| `listImages(id)` | `GET /paymentLinks/{id}/images` | Listar imagens de um link de pagamentos · `for await` |
| `getImageById(id, imageId)` | `GET /paymentLinks/{id}/images/{imageId}` | Recuperar uma única imagem do link de pagamentos |
| `deleteImage(id, imageId)` | `DELETE /paymentLinks/{id}/images/{imageId}` | Remover uma imagem do link de pagamentos |
| `setMainImage(id, imageId)` | `PUT /paymentLinks/{id}/images/{imageId}/setAsMain` | Definir imagem principal do link de pagamentos |

## `asaas.finance`

**Informações financeiras** · Classe: `FinanceAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `balance()` | `GET /finance/balance` | Recuperar saldo da conta |
| `paymentStatistics(params?)` | `GET /finance/payment/statistics` | Estatísticas de cobranças |
| `splitStatistics()` | `GET /finance/split/statistics` | Recuperar valores de split |

## `asaas.anticipations`

**Antecipações** · Classe: `AnticipationsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `create(params)` | `POST /anticipations` | Solicitar antecipação · `multipart` |
| `list(params?)` | `GET /anticipations` | Listar antecipações · `for await` |
| `getById(id)` | `GET /anticipations/{id}` | Recuperar uma única antecipação |
| `cancel(id)` | `POST /anticipations/{id}/cancel` | Cancelar antecipação |
| `simulate(params)` | `POST /anticipations/simulate` | Simular antecipação |
| `limits()` | `GET /anticipations/limits` | Recuperar limites de antecipações |
| `config()` | `GET /anticipations/configurations` | Recuperar status da antecipação automática |
| `updateConfig(params)` | `PUT /anticipations/configurations` | Atualizar status da antecipação automática |

## `asaas.chargebacks`

**Chargeback** · Classe: `ChargebacksAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `list(params?)` | `GET /chargebacks/` | Listar chargebacks · `for await` |
| `getByPaymentId(paymentId)` | `GET /payments/{paymentId}/chargeback` | Recuperar um único chargeback |
| `dispute(id, params)` | `POST /chargebacks/{id}/dispute` | Criar disputa de chargeback · `multipart` |

## `asaas.creditBureauReports`

**Consulta Serasa** · Classe: `CreditBureauReportsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `create(params)` | `POST /creditBureauReport` | Realizar consulta |
| `list(params?)` | `GET /creditBureauReport` | Listar consultas · `for await` |
| `getById(id)` | `GET /creditBureauReport/{id}` | Recuperar uma consulta |

## `asaas.notifications`

**Notificações** · Classe: `NotificationsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `updateById(id, params)` | `PUT /notifications/{id}` | Atualizar notificação existente |
| `updateBatch(params)` | `PUT /notifications/batch` | Atualizar notificações existentes em lote |

## `asaas.financialTransactions`

**Extrato** · Classe: `FinancialTransactionsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `list(params?)` | `GET /financialTransactions` | Recuperar extrato · `for await` |

## `asaas.fiscalInfo`

**Informações fiscais** · Classe: `FiscalInfoAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `get()` | `GET /fiscalInfo/` | Recuperar informações fiscais |
| `save(params)` | `POST /fiscalInfo/` | Criar e atualizar informações fiscais · `multipart` |
| `municipalOptions()` | `GET /fiscalInfo/municipalOptions` | Listar configurações municipais |
| `updateNationalPortal(params)` | `POST /fiscalInfo/nationalPortal` | Configurar portal emissor de notas fiscais |
| `preferences()` | `GET /fiscalInfo/preferences` | Recuperar preferências fiscais |
| `updatePreferences(params)` | `POST /fiscalInfo/preferences` | Atualizar preferências fiscais |
| `listServices(params?)` | `GET /fiscalInfo/services` | Listar serviços municipais · `for await` |
| `listFederalServiceCodes(params?)` | `GET /fiscalInfo/federalServiceCodes` | Listar códigos de serviços federais · `for await` |
| `listNbsCodes(params?)` | `GET /fiscalInfo/nbsCodes` | Listar códigos NBS · `for await` |
| `listOperationIndicatorCodes(params?)` | `GET /fiscalInfo/operationIndicatorCodes` | Listar códigos de indicadores de operações · `for await` |
| `listTaxClassificationCodes(params?)` | `GET /fiscalInfo/taxClassificationCodes` | Listar códigos de classificações tributárias · `for await` |
| `listTaxSituationCodes(params?)` | `GET /fiscalInfo/taxSituationCodes` | Listar códigos de situações tributárias · `for await` |

## `asaas.leanPayments`

**Cobranças com dados resumidos** · Classe: `LeanPaymentsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `new(params)` | `POST /lean/payments` | Criar nova cobrança com dados resumidos na resposta |
| `list(params?)` | `GET /lean/payments` | Listar cobranças com dados resumidos · `for await` |
| `getById(id)` | `GET /lean/payments/{id}` | Recuperar uma única cobrança com dados resumidos |
| `updateById(id, params)` | `PUT /lean/payments/{id}` | Atualizar cobrança existente com dados resumidos na resposta |
| `delete(id)` | `DELETE /lean/payments/{id}` | Excluir cobrança com dados resumidos |
| `restore(id)` | `POST /lean/payments/{id}/restore` | Restaurar cobrança removida com dados resumidos na resposta |
| `refund(id, params)` | `POST /lean/payments/{id}/refund` | Estornar cobrança com dados resumidos na resposta |
| `receiveInCash(id, params)` | `POST /lean/payments/{id}/receiveInCash` | Confirmar recebimento em dinheiro com dados resumidos na resposta |
| `undoReceivedInCash(id)` | `POST /lean/payments/{id}/undoReceivedInCash` | Desfazer confirmação de recebimento em dinheiro com dados resumidos na resposta |
| `captureAuthorizedPayment(id)` | `POST /lean/payments/{id}/captureAuthorizedPayment` | Capturar cobrança com Pré-Autorização com dados resumidos na resposta |

## `asaas.mobilePhoneRecharges`

**Recargas de celular** · Classe: `MobilePhoneRechargesAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `create(params)` | `POST /mobilePhoneRecharges` | Solicitar recarga |
| `list(params?)` | `GET /mobilePhoneRecharges` | Listar recargas de celular · `for await` |
| `getById(id)` | `GET /mobilePhoneRecharges/{id}` | Recuperar uma única recarga de celular |
| `cancel(id)` | `POST /mobilePhoneRecharges/{id}/cancel` | Cancelar uma recarga de celular |
| `provider(phoneNumber)` | `GET /mobilePhoneRecharges/{phoneNumber}/provider` | Buscar qual provedor o número pertence e os valores disponíveis para recarga |

## `asaas.accountDocuments`

**Envio de documentos White Label** · Classe: `AccountDocumentsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `list()` | `GET /myAccount/documents` | Verificar documentos pendentes |
| `send(id, params)` | `POST /myAccount/documents/{id}` | Enviar documentos · `multipart` |
| `getFileById(id)` | `GET /myAccount/documents/files/{id}` | Visualizar documento enviado |
| `updateFile(id, params)` | `POST /myAccount/documents/files/{id}` | Atualizar documento enviado · `multipart` |
| `deleteFile(id)` | `DELETE /myAccount/documents/files/{id}` | Remover documento enviado |

## `asaas.paymentDunnings`

**Negativações** · Classe: `PaymentDunningsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `create(params)` | `POST /paymentDunnings` | Criar uma negativação · `multipart` |
| `list(params?)` | `GET /paymentDunnings` | Listar negativações · `for await` |
| `listAvailablePayments(params?)` | `GET /paymentDunnings/paymentsAvailableForDunning` | Listar cobranças disponíveis para negativação · `for await` |
| `simulate(params)` | `POST /paymentDunnings/simulate` | Simular uma negativação |
| `getById(id)` | `GET /paymentDunnings/{id}` | Recuperar uma única negativação |
| `cancel(id)` | `POST /paymentDunnings/{id}/cancel` | Cancelar negativação |
| `resendDocuments(id, params)` | `POST /paymentDunnings/{id}/documents` | Reenviar documentos · `multipart` |
| `getHistory(id, params?)` | `GET /paymentDunnings/{id}/history` | Listar histórico de eventos · `for await` |
| `getPartialPayments(id, params?)` | `GET /paymentDunnings/{id}/partialPayments` | Listar pagamentos recebidos · `for await` |

## `asaas.splits`

**Splits** · Classe: `SplitsAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `listPaid(params?)` | `GET /payments/splits/paid` | Listar splits pagos · `for await` |
| `getPaidById(id)` | `GET /payments/splits/paid/{id}` | Recuperar um único split pago |
| `listReceived(params?)` | `GET /payments/splits/received` | Listar splits recebidos · `for await` |
| `getReceivedById(id)` | `GET /payments/splits/received/{id}` | Recuperar um único split recebido |

## `asaas.pixRecurring`

**Pix Recorrente** · Classe: `PixRecurringAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `list(params?)` | `GET /pix/transactions/recurrings` | Listar recorrências · `for await` |
| `getById(id)` | `GET /pix/transactions/recurrings/{id}` | Recuperar uma única recorrência |
| `cancel(id)` | `POST /pix/transactions/recurrings/{id}/cancel` | Cancelar uma recorrência |
| `listItems(id, params?)` | `GET /pix/transactions/recurrings/{id}/items` | Listar itens de uma recorrência · `for await` |
| `cancelItem(itemId)` | `POST /pix/transactions/recurrings/items/{itemId}/cancel` | Cancelar item de uma recorrência |

## `asaas.escrow`

**Conta Escrow** · Classe: `EscrowAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `defaultConfig()` | `GET /accounts/escrow` | Recuperar configuração padrão da Conta Escrow |
| `updateDefaultConfig(params)` | `POST /accounts/escrow` | Criar configuração padrão da Conta Escrow para todas as subcontas |
| `accountConfig(accountId)` | `GET /accounts/{accountId}/escrow` | Recuperar configuração da Conta Escrow para a subconta |
| `updateAccountConfig(accountId, params)` | `POST /accounts/{accountId}/escrow` | Salvar ou atualizar configuração da Conta Escrow para a subconta |
| `getByPaymentId(paymentId)` | `GET /payments/{paymentId}/escrow` | Recuperar garantia da cobrança na Conta Escrow |
| `finish(id)` | `POST /escrow/{id}/finish` | Encerrar garantia da cobrança na Conta Escrow |

## `asaas.sandbox`

**Ações em sandbox** · Classe: `SandboxAPI`

| Método | Endpoint | Descrição |
| :-- | :-- | :-- |
| `approveAccount()` | `POST /sandbox/myAccount/approve` | (Apenas Sandbox) Aprovar conta |
| `updateAccountOpeningPermission(params)` | `POST /sandbox/myAccount/accountOpeningPermission/updateStatus` | (Apenas Sandbox) Atualizar situação da consulta ao BC Protege+ |
| `confirmPayment(paymentId)` | `POST /sandbox/payment/{paymentId}/confirm` | (Apenas sandbox) Confirmar o pagamento |
| `forceOverdue(paymentId)` | `POST /sandbox/payment/{paymentId}/overdue` | (Apenas sandbox) Forçar o vencimento de uma cobrança |
| `confirmRefund(paymentId)` | `POST /sandbox/payment/{paymentId}/refund/confirm` | (Apenas sandbox) Confirmar o estorno de uma cobrança |
| `failRefund(paymentId)` | `POST /sandbox/payment/{paymentId}/refund/fail` | (Apenas sandbox) Falhar o estorno de uma cobrança |
| `startChargeback(paymentId)` | `POST /sandbox/payment/{paymentId}/chargeback` | (Apenas sandbox) Simular o início de um chargeback |
| `disputeChargeback(paymentId)` | `POST /sandbox/payment/{paymentId}/chargeback/dispute` | (Apenas sandbox) Simular a contestação de um chargeback |
| `winChargebackDispute(paymentId)` | `POST /sandbox/payment/{paymentId}/chargeback/dispute/win` | (Apenas sandbox) Simular a vitória na contestação de um chargeback |
| `loseChargebackDispute(paymentId)` | `POST /sandbox/payment/{paymentId}/chargeback/dispute/lose` | (Apenas sandbox) Simular a derrota na contestação de um chargeback |
