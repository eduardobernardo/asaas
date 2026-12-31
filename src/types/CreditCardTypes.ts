import {
  CreditCard,
  CreditCardHolderInfo,
  CreditCardResponse,
  IAsaasPaymentBoletoResponse,
} from './AsaasTypes';

export type CreditCardData = Required<CreditCard>;

export type CreditCardHolderData = CreditCardHolderInfo &
  Required<
    Pick<
      CreditCardHolderInfo,
      'name' | 'email' | 'cpfCnpj' | 'postalCode' | 'addressNumber' | 'phone'
    >
  >;

export interface ITokenizeCreditCardParams {
  customer: string;
  creditCard: CreditCardData;
  creditCardHolderInfo: CreditCardHolderData;
  /** IP de onde o cliente faz a compra, não o do seu servidor. */
  remoteIp: string;
}

export type ITokenizedCreditCardResponse = Required<CreditCardResponse>;

export interface IPreAuthorizationConfig {
  /** Dias corridos até a pré-autorização expirar. */
  daysToExpire: number;
}

/** Dispositivo do titular, usado na análise de risco do 3D Secure. */
export interface IDeviceInfo {
  colorDepth: number;
  screenHeight: number;
  screenWidth: number;
  /** Diferença, em horas, entre o UTC e o horário do dispositivo. */
  timeZoneOffset: number;
  language: string;
  userAgent: string;
  remoteIp: string;
}

interface ICardAuthenticationParams {
  /** Habilita o 3D Secure. */
  threeDSecure?: { callbackUrl: string };
  deviceInfo?: IDeviceInfo;
}

/** Pagamento com os dados do cartão ou com o token de um cartão já salvo. */
export type IPayWithCreditCardParams = ICardAuthenticationParams &
  (
    | {
        creditCard: CreditCardData;
        creditCardHolderInfo: CreditCardHolderData;
        creditCardToken?: undefined;
      }
    | {
        creditCardToken: string;
        creditCard?: undefined;
        creditCardHolderInfo?: undefined;
      }
  );

export type PaymentStatusType =
  | 'PENDING'
  | 'RECEIVED'
  | 'CONFIRMED'
  | 'OVERDUE'
  | 'REFUNDED'
  | 'RECEIVED_IN_CASH'
  | 'REFUND_REQUESTED'
  | 'REFUND_IN_PROGRESS'
  | 'CHARGEBACK_REQUESTED'
  | 'CHARGEBACK_DISPUTE'
  | 'AWAITING_CHARGEBACK_REVERSAL'
  | 'DUNNING_REQUESTED'
  | 'DUNNING_RECEIVED'
  | 'AWAITING_RISK_ANALYSIS';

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
