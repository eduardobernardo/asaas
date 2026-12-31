/**
 * Recebimentos Pix sem cobrança vinculada. São habilitados pelo painel do Asaas:
 * a API não os aceita em `events` ao criar um webhook.
 */
export enum PixCreditWebhook {
  /**
   * Recebimento Pix concluído.
   */
  PIX_CREDIT_RECEIVED = 'PIX_CREDIT_RECEIVED',

  /**
   * Recebimento Pix em análise de risco, com valor indisponível.
   */
  PIX_CREDIT_AWAITING_RISK_ANALYSIS = 'PIX_CREDIT_AWAITING_RISK_ANALYSIS',

  /**
   * Recebimento Pix aprovado na análise de risco.
   */
  PIX_CREDIT_APPROVED_BY_RISK_ANALYSIS = 'PIX_CREDIT_APPROVED_BY_RISK_ANALYSIS',

  /**
   * Recebimento Pix reprovado na análise de risco.
   */
  PIX_CREDIT_REPROVED_BY_RISK_ANALYSIS = 'PIX_CREDIT_REPROVED_BY_RISK_ANALYSIS',

  /**
   * Estorno do crédito Pix concluído.
   */
  PIX_CREDIT_REFUND_DONE = 'PIX_CREDIT_REFUND_DONE',

  /**
   * Estorno do crédito Pix recusado.
   */
  PIX_CREDIT_REFUND_REFUSED = 'PIX_CREDIT_REFUND_REFUSED',
}
