export enum PhoneRechargeWebhook {
  /**
   * Recarga de celular pendente.
   */
  MOBILE_PHONE_RECHARGE_PENDING = 'MOBILE_PHONE_RECHARGE_PENDING',

  /**
   * Recarga de celular cancelada.
   */
  MOBILE_PHONE_RECHARGE_CANCELLED = 'MOBILE_PHONE_RECHARGE_CANCELLED',

  /**
   * Recarga de celular confirmada.
   */
  MOBILE_PHONE_RECHARGE_CONFIRMED = 'MOBILE_PHONE_RECHARGE_CONFIRMED',

  /**
   * Recarga de celular estornada.
   */
  MOBILE_PHONE_RECHARGE_REFUNDED = 'MOBILE_PHONE_RECHARGE_REFUNDED',
}
