// Compilado por scripts/check-package.js contra o pacote instalado. Cada
// `@ts-expect-error` falha se o tipo correspondente degradar para `any`.
import { AsaasClient, parseWebhookPayload } from 'asaas';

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
