import { IAsaasWebhook } from '../types';

const EVENT_PREFIXES = [
  'ACCESS_TOKEN_',
  'ACCOUNT_STATUS_',
  'BALANCE_VALUE_',
  'BILL_',
  'CHECKOUT_',
  'INTERNAL_TRANSFER_',
  'INVOICE_',
  'MOBILE_PHONE_RECHARGE_',
  'PAYMENT_',
  'PIX_AUTOMATIC_RECURRING_',
  'PIX_CREDIT_',
  'RECEIVABLE_ANTICIPATION_',
  'SUBSCRIPTION_',
  'TRANSFER_',
];

/**
 * Tipa o corpo recebido em um webhook, ou retorna `null` se a categoria do
 * evento for desconhecida. Não valida os campos do payload.
 */
export function parseWebhookPayload(payload: {
  event: string;
}): IAsaasWebhook | null {
  const known = EVENT_PREFIXES.some((prefix) =>
    payload.event.startsWith(prefix),
  );
  return known ? (payload as IAsaasWebhook) : null;
}
