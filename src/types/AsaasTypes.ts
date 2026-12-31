import {
  AsaasQueries,
  AsaasSchemas,
  WithId,
  WithNullable,
  WithRequired,
} from './Schemas';

export * from './InputTypes';

export interface AsaasOptions {
  sandbox?: boolean;
  sandboxUrl?: string;
  baseUrl?: string;
  userAgent?: string;
  /** Registra as falhas com `console.error`. Padrão: `false`. */
  printError?: boolean;
  /** Tempo limite de cada tentativa, em ms. `0` desliga. Padrão: 60000. */
  timeout?: number;
  /**
   * Quantas vezes repetir uma consulta (`GET`) após um 429 ou uma falha de
   * rede. Escritas nunca são repetidas. Padrão: 2.
   */
  maxRetries?: number;
  /**
   * Maior espera aceita entre tentativas, em ms. Se a API pedir mais do que
   * isso, como na cota de 12 horas, o erro sai na hora. Padrão: 60000.
   */
  maxRetryDelay?: number;
  /** Substitui o `fetch` global, por exemplo para usar um proxy. */
  fetch?: typeof fetch;
}

export interface APIOptions {
  printError?: boolean;
}

export interface IAsaasPagination<T> {
  object: 'list';
  hasMore: boolean;
  totalCount: number;
  limit: number;
  offset: number;
  data: T[];
}

export interface IListParams {
  offset?: number;
  /** De 1 a 100. Padrão da API: 10. */
  limit?: number;
}

export type IAsaasCustomer = AsaasSchemas['CustomerSaveRequestDTO'];

export type IAsaasCustomerResponse = WithId<
  AsaasSchemas['CustomerGetResponseDTO']
>;

export type IListCustomersParams = AsaasQueries['GET /customers'];

export type IListAsaasCustomerResponse =
  IAsaasPagination<IAsaasCustomerResponse>;

export interface IAsaasDeleteResponse {
  deleted?: boolean;
  id?: string;
}

//Payments
export type BillingType = AsaasSchemas['PaymentSaveRequestBillingType'];

export type IAsaasPayment = AsaasSchemas['PaymentSaveRequestDTO'] &
  Partial<AsaasSchemas['PaymentSaveWithCreditCardRequestDTO']> & {
    paymentExternalReference?: string;
  };

export type IAsaasPaymentResponse = WithNullable<
  Omit<WithId<AsaasSchemas['PaymentGetResponseDTO']>, 'refunds'>,
  | 'bankSlipUrl'
  | 'chargeback'
  | 'checkoutSession'
  | 'creditDate'
  | 'description'
  | 'escrow'
  | 'estimatedCreditDate'
  | 'externalReference'
  | 'nossoNumero'
  | 'split'
> & {
  /** Vem nos webhooks e nas cobranças com dados resumidos. */
  confirmedDate?: string | null;
  refunds?: IAsaasPaymentRefundResponse[] | null;
};

export type IListPaymentsParams = AsaasQueries['GET /payments'];

export type IListAsaasPaymentsResponse =
  IAsaasPagination<IAsaasPaymentResponse>;

export type IAsaasPaymentRefund = AsaasSchemas['PaymentRefundRequestDTO'];

export type IAsaasPaymentRefundResponse = WithNullable<
  Omit<
    WithRequired<
      AsaasSchemas['PaymentRefundGetResponseDTO'],
      'dateCreated' | 'status' | 'value'
    >,
    'refundedSplits'
  >,
  | 'description'
  | 'effectiveDate'
  | 'endToEndIdentifier'
  | 'transactionReceiptUrl'
> & {
  refundedSplits?:
    | Required<AsaasSchemas['PaymentRefundedSplitResponseDTO']>[]
    | null;
};

export type IListPaymentRefundsResponse =
  IAsaasPagination<IAsaasPaymentRefundResponse>;

export type IAsaasPaymentBoletoResponse =
  AsaasSchemas['PaymentIdentificationFieldResponseDTO'];

export type PaymentStatusType = AsaasSchemas['PaymentGetResponsePaymentStatus'];

export interface IPaymentStatusResponse {
  status: PaymentStatusType;
}

export interface IPaymentBillingInfoResponse {
  pix?: {
    encodedImage: string;
    payload: string;
    expirationDate: string;
    description?: string | null;
  } | null;
  creditCard?: CreditCardResponse | null;
  bankSlip?:
    | (IAsaasPaymentBoletoResponse & {
        bankSlipUrl?: string;
        daysAfterDueDateToRegistrationCancellation?: number | null;
      })
    | null;
}

export type IAsaasPaymentPixQrCodeResponse =
  AsaasSchemas['PaymentPixQrCodeResponseDTO'];

export type IAsaasPaymentReceivedInCash =
  AsaasSchemas['PaymentReceiveInCashRequestDTO'];

export type CreditCard = AsaasSchemas['CreditCardRequestDTO'];

export type CreditCardHolderInfo =
  AsaasSchemas['CreditCardHolderInfoRequestDTO'];

export type CreditCardResponse =
  AsaasSchemas['PaymentSaveWithCreditCardCreditCardDTO'];

export type DiscountType = AsaasSchemas['PaymentDiscountDiscountType'];

export type Discount = AsaasSchemas['PaymentDiscountDTO'];

export type Fine = AsaasSchemas['PaymentFineRequestDTO'];

export type Split = AsaasSchemas['PaymentSplitRequestDTO'];

export type IAsaasPaymentLimitResponse =
  AsaasSchemas['PaymentLimitsResponseDTO'];

export type Creation = AsaasSchemas['PaymentLimitsResponseCreationDTO'];

export type Daily = AsaasSchemas['PaymentLimitsResponseCreationDailyDTO'];

export type IListInstallmentsParams = AsaasQueries['GET /installments'];

export type IAsaasPaymentInstallment = WithNullable<
  WithId<AsaasSchemas['InstallmentGetResponseDTO']>,
  'chargeback' | 'checkoutSession' | 'description' | 'paymentLink' | 'refunds'
>;

export type ICreateInstallmentParams =
  AsaasSchemas['InstallmentSaveRequestDTO'] &
    Partial<AsaasSchemas['InstallmentSaveWithCreditCardRequestDTO']>;

export type IRefundInstallmentParams =
  AsaasSchemas['InstallmentRefundRequestDTO'];

export type IListInstallmentPaymentsParams =
  AsaasQueries['GET /installments/{id}/payments'] & IListParams;

export type IDeleteInstallmentPaymentsResponse =
  AsaasSchemas['InstallmentDeletePaymentsResponseDTO'];

export type IUpdateInstallmentSplitsParams =
  AsaasSchemas['InstallmentUpdateSplitRequestDTO'];

export type IUpdateInstallmentSplitsResponse =
  AsaasSchemas['InstallmentUpdateSplitResponseDTO'];

export type Chargeback = AsaasSchemas['PaymentChargebackResponseDTO'];

export type IListAsaasInstallmentsResponse =
  IAsaasPagination<IAsaasPaymentInstallment>;

export type IInstallmentsParams =
  AsaasQueries['GET /installments/{id}/paymentBook'];

export type SubscriptionCycleType =
  AsaasSchemas['SubscriptionSaveRequestCycle'];

export type SubscriptionBillingType = BillingType;

/**
 * Oferta do Pix Automático na assinatura: não oferecido, opcional ou
 * obrigatório para o pagador.
 */
export type PixAutomaticAuthorizationMode =
  | 'DISABLED'
  | 'OPTIONAL'
  | 'REQUIRED';

// Subscriptions
// https://docs.asaas.com/reference/criar-nova-assinatura
export type ICreateSubscriptionParams =
  AsaasSchemas['SubscriptionSaveRequestDTO'];

// https://docs.asaas.com/reference/criar-assinatura-com-cartao-de-credito
export type ICreateSubscriptionWithCreditCardParams =
  ICreateSubscriptionParams &
    Partial<AsaasSchemas['SubscriptionSaveWithCreditCardRequestDTO']>;

export type IListSubscriptionsParams = Omit<
  AsaasQueries['GET /subscriptions'],
  'deletedOnly' | 'includeDeleted'
> & {
  deletedOnly?: boolean;
  includeDeleted?: boolean;
};

export type IListSubscriptionsResponse = IAsaasPagination<ISubscription>;

export type SubscriptionStatusType = 'ACTIVE' | 'INACTIVE';

export type IUpdateSubscriptionParams = Partial<ICreateSubscriptionParams> & {
  updatePendingPayments?: boolean;
  status?: SubscriptionStatusType;
};

export type ISubscription = WithNullable<
  Omit<WithId<AsaasSchemas['SubscriptionGetResponseDTO']>, 'split'>,
  'checkoutSession' | 'description' | 'endDate' | 'maxPayments'
> & {
  split?: ISubscriptionSplit[] | null;
  /** Vem quando a assinatura é paga com cartão. */
  creditCard?: CreditCardResponse;
};

export type ISubscriptionSplit = WithNullable<
  WithRequired<AsaasSchemas['SubscriptionSplitResponseDTO'], 'walletId'>,
  | 'description'
  | 'disabledReason'
  | 'externalReference'
  | 'fixedValue'
  | 'percentualValue'
>;

/** Mesma cobrança de `payments`. */
export type ISubscriptionPayment = IAsaasPaymentResponse;

export type IListSubscriptionPaymentsResponse =
  IAsaasPagination<ISubscriptionPayment>;

export type IPixStaticQrCode = AsaasSchemas['PixQrCodeSaveRequestDTO'];

export interface IPixStaticQrCodeResponse {
  id: string;
  encodedImage?: string;
  payload?: string;
  allowsMultiplePayments: boolean;
  expirationDate: string;
  externalReference?: string | null;
  description?: string | null;
}

export interface Callback {
  successUrl: string;
  autoRedirect?: boolean;
}

export interface ICity {
  object: string;
  id: number;
  ibgeCode: string;
  name: string;
  districtCode: string;
  district: string;
  state: string;
}

/** Dados do novo cartão ou o token de um cartão já salvo. */
export type IUpdateSubscriptionCreditCardParams = {
  /** IP de onde o cliente informa o cartão, não o do seu servidor. */
  remoteIp: string;
} & (
  | {
      creditCard: CreditCard;
      creditCardHolderInfo: CreditCardHolderInfo;
      creditCardToken?: undefined;
    }
  | {
      creditCardToken: string;
      creditCard?: undefined;
      creditCardHolderInfo?: undefined;
    }
);

export type IListSubscriptionPaymentsParams =
  AsaasQueries['GET /subscriptions/{id}/payments'] & IListParams;

export type ISubscriptionPaymentBookParams =
  AsaasQueries['GET /subscriptions/{id}/paymentBook'];

export type IListSubscriptionInvoicesParams =
  AsaasQueries['GET /subscriptions/{id}/invoices'];

export type ISubscriptionInvoiceSettings =
  AsaasSchemas['SubscriptionInvoiceConfigGetResponseDTO'];

export type ICreateSubscriptionInvoiceSettingsParams =
  AsaasSchemas['SubscriptionConfigureInvoiceRequestDTO'];

export type IUpdateSubscriptionInvoiceSettingsParams =
  AsaasSchemas['SubscriptionInvoiceConfigUpdateRequestDTO'];
