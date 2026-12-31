export enum AccessTokenWebhook {
  /**
   * Chave de API criada.
   */
  ACCESS_TOKEN_CREATED = 'ACCESS_TOKEN_CREATED',

  /**
   * Chave de API excluída.
   */
  ACCESS_TOKEN_DELETED = 'ACCESS_TOKEN_DELETED',

  /**
   * Chave de API desabilitada.
   */
  ACCESS_TOKEN_DISABLED = 'ACCESS_TOKEN_DISABLED',

  /**
   * Chave de API habilitada.
   */
  ACCESS_TOKEN_ENABLED = 'ACCESS_TOKEN_ENABLED',

  /**
   * Chave de API expirada.
   */
  ACCESS_TOKEN_EXPIRED = 'ACCESS_TOKEN_EXPIRED',

  /**
   * Chave de API próxima da expiração por falta de uso.
   */
  ACCESS_TOKEN_EXPIRING_SOON = 'ACCESS_TOKEN_EXPIRING_SOON',
}
