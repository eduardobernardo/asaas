import {
  AsaasDateInput,
  Callback,
  IAsaasPagination,
  SubscriptionBillingType,
  SubscriptionCycleType,
} from './AsaasTypes';

export type PaymentLinkChargeType = 'DETACHED' | 'RECURRENT' | 'INSTALLMENT';

export interface ICreatePaymentLinkParams {
  name: string;
  billingType: SubscriptionBillingType;
  chargeType: PaymentLinkChargeType;
  description?: string;
  endDate?: AsaasDateInput;
  /** Sem valor, o pagador informa quanto quer pagar. */
  value?: number;
  /** Dias úteis para pagar o boleto depois de gerado. */
  dueDateLimitDays?: number;
  /** Somente com `chargeType` `RECURRENT`. */
  subscriptionCycle?: SubscriptionCycleType;
  /** Somente com `chargeType` `INSTALLMENT`. */
  maxInstallmentCount?: number;
  externalReference?: string;
  notificationEnabled?: boolean;
  callback?: Callback;
  isAddressRequired?: boolean;
  /** Quantidade máxima de vendas do link. */
  limit?: number;
}

export interface IUpdatePaymentLinkParams
  extends Partial<ICreatePaymentLinkParams> {
  active?: boolean;
}

export interface IPaymentLinkResponse {
  id: string;
  name: string;
  value?: number | null;
  active: boolean;
  chargeType: PaymentLinkChargeType;
  url: string;
  billingType: SubscriptionBillingType;
  subscriptionCycle?: SubscriptionCycleType | null;
  description?: string | null;
  endDate?: string | null;
  deleted: boolean;
  viewCount: number;
  maxInstallmentCount?: number | null;
  dueDateLimitDays?: number | null;
  notificationEnabled: boolean;
  isAddressRequired?: boolean;
  externalReference?: string | null;
}

export interface IListPaymentLinksParams {
  offset?: number;
  limit?: number;
  active?: boolean;
  includeDeleted?: boolean;
  name?: string;
  externalReference?: string;
}

export type IListPaymentLinksResponse = IAsaasPagination<IPaymentLinkResponse>;

export interface IAddPaymentLinkImageParams {
  /** Conteúdo do arquivo; um `Buffer` serve. */
  image: Uint8Array;
  /** Nome com extensão, por exemplo `cover.png`. */
  fileName: string;
  /** Tipo MIME, por exemplo `image/png`. */
  contentType?: string;
  /** `true` para definir como imagem principal. */
  main?: boolean;
}

export interface IPaymentLinkImageResponse {
  id: string;
  main: boolean;
  image: {
    originalName: string;
    size: number;
    extension: string;
    previewUrl: string;
    downloadUrl: string;
  };
}

export type IListPaymentLinkImagesResponse =
  IAsaasPagination<IPaymentLinkImageResponse>;
