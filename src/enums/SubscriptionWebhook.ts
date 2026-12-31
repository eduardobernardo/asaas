export enum SubscriptionWebhook {
  /**
   * Geração de nova assinatura.
   */
  SUBSCRIPTION_CREATED = 'SUBSCRIPTION_CREATED',

  /**
   * Alteração na assinatura.
   */
  SUBSCRIPTION_UPDATED = 'SUBSCRIPTION_UPDATED',

  /**
   * Assinatura inativada.
   */
  SUBSCRIPTION_INACTIVATED = 'SUBSCRIPTION_INACTIVATED',

  /**
   * Assinatura removida.
   */
  SUBSCRIPTION_DELETED = 'SUBSCRIPTION_DELETED',

  /**
   * Split da assinatura desativado.
   */
  SUBSCRIPTION_SPLIT_DISABLED = 'SUBSCRIPTION_SPLIT_DISABLED',

  /**
   * Assinatura bloqueada por divergência de split.
   */
  SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK = 'SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK',

  /**
   * Bloqueio da assinatura por divergência de split finalizado.
   */
  SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK_FINISHED = 'SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK_FINISHED',
}
