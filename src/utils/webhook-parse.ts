import * as webhookEnums from '../enums';
import { IAsaasWebhook } from '../types';

const KNOWN_EVENTS = new Set<string>(
  Object.values(webhookEnums).flatMap((group) => Object.values(group)),
);

/**
 * Tipa o corpo recebido em um webhook, ou retorna `null` se o evento for
 * desconhecido ou o payload for inválido. Não valida os demais campos.
 */
export function parseWebhookPayload(payload: {
  event: string;
}): IAsaasWebhook | null {
  if (
    !payload ||
    typeof payload !== 'object' ||
    typeof payload.event !== 'string'
  ) {
    return null;
  }
  return KNOWN_EVENTS.has(payload.event) ? (payload as IAsaasWebhook) : null;
}
