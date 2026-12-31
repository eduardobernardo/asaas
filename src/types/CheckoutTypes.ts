import { AsaasDateInput, SubscriptionCycleType } from './AsaasTypes';

export type CheckoutBillingType = 'CREDIT_CARD' | 'PIX';

export type CheckoutChargeType = 'DETACHED' | 'RECURRENT' | 'INSTALLMENT';

export type CheckoutStatusType = 'ACTIVE' | 'CANCELED' | 'EXPIRED' | 'PAID';

export interface ICheckoutCallback {
  successUrl: string;
  cancelUrl: string;
  expiredUrl?: string;
}

export interface ICheckoutItem {
  name: string;
  quantity: number;
  value: number;
  imageBase64: string;
  description?: string;
  externalReference?: string;
}

export interface ICheckoutCustomerData {
  name?: string;
  cpfCnpj?: string;
  email?: string;
  phone?: string;
  address?: string;
  addressNumber?: number;
  complement?: string;
  province?: string;
  postalCode?: string;
  /** Código da cidade no Asaas. */
  city?: number;
}

export interface ICheckoutSplit {
  walletId: string;
  fixedValue?: number;
  /** Nas cobranças o nome deste campo é `percentualValue`. */
  percentageValue?: number;
  /** Somente parcelamentos. */
  totalFixedValue?: number;
}

export interface ICheckoutInstallment {
  maxInstallmentCount?: number;
}

export interface ICreateCheckoutParams {
  billingTypes: CheckoutBillingType[];
  chargeTypes: CheckoutChargeType[];
  callback: ICheckoutCallback;
  items: ICheckoutItem[];
  minutesToExpire?: number;
  externalReference?: string;
  customerData?: ICheckoutCustomerData;
  /** Obrigatório se `chargeTypes` incluir `RECURRENT`. */
  subscription?: {
    cycle?: SubscriptionCycleType;
    nextDueDate?: AsaasDateInput;
    endDate?: AsaasDateInput;
  };
  /** Exige `INSTALLMENT` em `chargeTypes`. */
  installment?: ICheckoutInstallment;
  splits?: ICheckoutSplit[];
}

export interface ICheckoutResponse {
  id: string;
  link: string | null;
  status: CheckoutStatusType;
  billingTypes: CheckoutBillingType[];
  chargeTypes: CheckoutChargeType[];
  minutesToExpire: number;
  externalReference?: string | null;
  callback: ICheckoutCallback;
  items: ICheckoutItem[];
  customerData?: ICheckoutCustomerData | null;
  subscription?: {
    cycle?: SubscriptionCycleType;
    nextDueDate?: string;
    endDate?: string;
  } | null;
  installment?: ICheckoutInstallment | null;
  split?: ICheckoutSplit[] | null;
}
