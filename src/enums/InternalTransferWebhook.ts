export enum InternalTransferWebhook {
  /**
   * Crédito de uma movimentação interna.
   */
  INTERNAL_TRANSFER_CREDIT = 'INTERNAL_TRANSFER_CREDIT',

  /**
   * Débito de uma movimentação interna (somente no fluxo Avalista-Devedor).
   */
  INTERNAL_TRANSFER_DEBIT = 'INTERNAL_TRANSFER_DEBIT',
}
