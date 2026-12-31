// Compilado por scripts/check-package.mjs contra o pacote instalado. Cada
// `@ts-expect-error` falha se o tipo correspondente degradar para `any`.
import { AsaasClient, parseWebhookPayload, PaymentsWebhook } from 'asaas';

export async function transfers(asaas: AsaasClient) {
  const transfer = await asaas.transfers.create({
    value: 10,
    pixAddressKey: 'key',
    pixAddressKeyType: 'EVP',
  });
  const id: string = transfer.id;

  // @ts-expect-error value é number
  await asaas.transfers.create({ value: '10' });
  // @ts-expect-error id é string
  const wrongId: number = transfer.id;
  // @ts-expect-error campo inexistente
  transfer.doesNotExist;

  return [id, wrongId];
}

export async function invoices(asaas: AsaasClient) {
  const invoice = await asaas.invoices.getById('inv_1');
  const value: number = invoice.value;

  // @ts-expect-error status fora do enum
  await asaas.invoices.list({ status: 'UNKNOWN' });
  // @ts-expect-error value é number
  const wrongValue: string = invoice.value;
  // @ts-expect-error campo inexistente
  invoice.doesNotExist;

  return [value, wrongValue];
}

export async function webhooks(asaas: AsaasClient) {
  const webhook = await asaas.webhooks.getById('1');
  const url: string = webhook.url;

  await asaas.webhooks.updateById('1', {
    events: [PaymentsWebhook.PAYMENT_RECEIVED, 'PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CREATED'],
  });
  // @ts-expect-error evento inexistente
  await asaas.webhooks.updateById('1', { events: ['UNKNOWN'] });
  // @ts-expect-error sendType fora do enum
  await asaas.webhooks.updateById('1', { sendType: 'RANDOM' });
  // @ts-expect-error campo inexistente
  webhook.doesNotExist;

  const parsed = parseWebhookPayload({ event: 'INVOICE_CREATED' });
  if (parsed && 'invoice' in parsed) {
    const invoiceId: string = parsed.invoice.id;
    // @ts-expect-error campo inexistente
    parsed.invoice.doesNotExist;
    return [url, invoiceId];
  }
  return [url];
}

export function webhookPayload(event: string) {
  const parsed = parseWebhookPayload({ event });
  if (parsed?.event === 'TRANSFER_DONE') {
    // @ts-expect-error o payload de transferência vem em `transfer`
    parsed.bill;
    return parsed.transfer.id;
  }
  if (parsed?.event === PaymentsWebhook.PAYMENT_RECEIVED) {
    return parsed.payment.id;
  }
  if (parsed && 'anticipation' in parsed) return parsed.anticipation.id;
  return null;
}

export async function dates(asaas: AsaasClient) {
  const payment = { customer: 'cus_1', billingType: 'PIX', value: 10 };
  await asaas.payments.new({ ...payment, dueDate: '2027-01-01' });
  await asaas.payments.new({ ...payment, dueDate: new Date('2027-01-01') });
  // @ts-expect-error dueDate não aceita timestamp
  await asaas.payments.new({ ...payment, dueDate: 1798761600000 });
}

export async function newResources(asaas: AsaasClient) {
  await asaas.payments.payWithCreditCard('pay_1', { creditCardToken: 't' });
  // @ts-expect-error falta o cartão ou o token
  await asaas.payments.payWithCreditCard('pay_1', {});
  // @ts-expect-error a API só cria chaves EVP
  await asaas.pixAddressKeys.create({ type: 'CPF' });

  const { balance } = await asaas.finance.balance();
  // @ts-expect-error balance é number
  const wrongBalance: string = balance;
  return wrongBalance;
}
