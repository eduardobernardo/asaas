import {
  AccessTokenWebhook,
  AccountStatusWebhook,
  BalanceWebhook,
  BillWebhook,
  CheckoutWebhook,
  InternalTransferWebhook,
  InvoicesWebhook,
  PaymentsWebhook,
  PhoneRechargeWebhook,
  PixAutomaticWebhook,
  PixCreditWebhook,
  ReceivableWebhook,
  SubscriptionWebhook,
  TransferWebhook,
} from '../enums';
import { IAccountStatus } from './AccountTypes';
import {
  Discount,
  IAsaasPagination,
  IAsaasPaymentResponse,
  ISubscription,
} from './AsaasTypes';
import { IBillResponse } from './BillTypes';
import {
  ICheckoutItem,
  ICheckoutResponse,
  ICheckoutSplit,
} from './CheckoutTypes';
import { IInvoiceResponse } from './InvoiceTypes';
import {
  IPixAutomaticAuthorizationResponse,
  IPixAutomaticPaymentInstructionResponse,
  IPixTransactionDetails,
} from './PixTypes';
import { AsaasQueries } from './Schemas';
import { ITransferResponse } from './TransferTypes';

/**
 * Eventos aceitos ao configurar um webhook. São os valores dos enums em texto:
 * tanto `PaymentsWebhook.PAYMENT_RECEIVED` quanto `'PAYMENT_RECEIVED'` valem.
 */
export type WebhookEvent = `${
  | AccessTokenWebhook
  | AccountStatusWebhook
  | BalanceWebhook
  | BillWebhook
  | CheckoutWebhook
  | InternalTransferWebhook
  | InvoicesWebhook
  | PaymentsWebhook
  | PhoneRechargeWebhook
  | PixAutomaticWebhook
  | ReceivableWebhook
  | SubscriptionWebhook
  | TransferWebhook}`;

export type WebhookSendType = 'SEQUENTIALLY' | 'NON_SEQUENTIALLY';

export interface ICreateWebhookParams {
  name: string;
  url: string;
  email: string;
  sendType: WebhookSendType;
  enabled?: boolean; // default true
  interrupted?: boolean; // default false
  authToken?: string;
  /** Versão da API usada nos payloads. */
  apiVersion?: number;
  events: WebhookEvent[];
}

export type IUpdateWebhookParams = Partial<ICreateWebhookParams>;

export interface IWebhookResponse extends ICreateWebhookParams {
  id: string;
  hasAuthToken?: boolean;
  penalizedRequestsCount?: number;
}

export type IListWebhooksParams = AsaasQueries['GET /webhooks'];

export type IListWebhooksResponse = IAsaasPagination<IWebhookResponse>;

interface IAsaasWebhookBase {
  /** Identificador do evento. Use-o para não processar o evento duas vezes. */
  id: string;
  dateCreated: string;
  account?: {
    id: string;
    /** Conta raiz, quando o evento é de uma subconta. */
    ownerId: string | null;
  };
}

export interface IAsaasWebhookAccountStatus extends IAsaasWebhookBase {
  event: `${AccountStatusWebhook}`;
  accountStatus: IAccountStatus;
  /** Presente nos eventos de expiração de dados e encerramento de conta. */
  additionalInfo?: {
    scheduledDate?: string;
    disableReason?: string;
    cancellationDate?: string;
    disableDate?: string;
  };
}

export interface IAsaasWebhookBill extends IAsaasWebhookBase {
  event: `${BillWebhook}`;
  bill: IBillResponse;
}

export interface IAsaasWebhookTransfer extends IAsaasWebhookBase {
  event: `${TransferWebhook}`;
  transfer: ITransferResponse;
}

export interface IAsaasWebhookPayment extends IAsaasWebhookBase {
  event: `${PaymentsWebhook}`;
  payment: IAsaasPaymentResponse;
  /** Presente em `PAYMENT_REFUND_DENIED`. */
  additionalInfo?: { denialReason?: string };
}

export interface IAsaasWebhookInvoice extends IAsaasWebhookBase {
  event: `${InvoicesWebhook}`;
  invoice: IInvoiceResponse;
}

export interface IAsaasWebhookPhoneRecharge extends IAsaasWebhookBase {
  event: `${PhoneRechargeWebhook}`;
  mobilePhoneRecharge: {
    id: string;
    value: number;
    phoneNumber: string;
    status:
      | 'PENDING'
      | 'CONFIRMED'
      | 'CANCELLED'
      | 'REFUNDED'
      | 'WAITING_CRITICAL_ACTION';
    canBeCancelled: boolean;
    operatorName: string;
  };
}

export interface IAsaasWebhookReceivable extends IAsaasWebhookBase {
  event: `${ReceivableWebhook}`;
  anticipation: {
    object: string;
    id: string;
    installment: string | null;
    payment: string | null;
    status:
      | 'PENDING'
      | 'DENIED'
      | 'CREDITED'
      | 'DEBITED'
      | 'CANCELLED'
      | 'OVERDUE'
      | 'SCHEDULED';
    anticipationDate: string;
    dueDate: string;
    requestDate: string;
    fee: number;
    anticipationDays: number;
    netValue: number;
    totalValue: number;
    value: number;
    denialObservation: string | null;
  };
}

export interface IAsaasWebhookSubscription extends IAsaasWebhookBase {
  event: `${SubscriptionWebhook}`;
  subscription: Omit<ISubscription, 'paymentLink' | 'discount'> & {
    paymentLink?: string | null;
    discount?: Discount & { limitDate?: string | null };
    sendPaymentByPostalService?: boolean;
  };
}

export interface IAsaasWebhookCheckout extends IAsaasWebhookBase {
  event: `${CheckoutWebhook}`;
  checkout: Omit<ICheckoutResponse, 'billingTypes' | 'items' | 'split'> & {
    /** O webhook traz nomes internos, como `MUNDIPAGG_CIELO`. */
    billingTypes: string[];
    items: Omit<ICheckoutItem, 'imageBase64'>[];
    customer?: string | null;
    /** Aqui o percentual vem em `percentualValue`, e não `percentageValue`. */
    split?:
      | (Pick<ICheckoutSplit, 'walletId'> & {
          fixedValue?: number | null;
          percentualValue?: number | null;
          totalFixedValue?: number | null;
        })[]
      | null;
  };
}

export interface IAsaasWebhookBalance extends IAsaasWebhookBase {
  event: `${BalanceWebhook}`;
  balanceData: {
    value: number;
    date: string;
    description: string;
    type:
      | 'PIX_INFRACTION'
      | 'JUDICIAL'
      | 'ADMINISTRATIVE'
      | 'CONTRACTUAL_EFFECT';
    paymentId: string | null;
  };
}

export interface IAsaasWebhookInternalTransfer extends IAsaasWebhookBase {
  event: `${InternalTransferWebhook}`;
  internalTransferData: {
    description: string;
    value: number;
    date: string;
    type: 'INTERNAL_LOAN' | 'SPLIT' | 'INTERNAL_TRANSFER';
  };
}

export interface IAsaasWebhookAccessToken extends IAsaasWebhookBase {
  event: `${AccessTokenWebhook}`;
  accessToken: {
    id: string;
    name: string;
    enabled: boolean;
    dateCreated: string;
    disableReason: 'MANUAL' | 'LACK_OF_USE' | null;
    expirationDate: string | null;
    projectedExpirationDateByLackOfUse: string | null;
  };
}

export interface IAsaasWebhookPixAutomaticAuthorization
  extends IAsaasWebhookBase {
  event: Extract<
    `${PixAutomaticWebhook}`,
    `PIX_AUTOMATIC_RECURRING_AUTHORIZATION_${string}`
  >;
  authorization: IPixAutomaticAuthorizationResponse;
}

export interface IAsaasWebhookPixAutomaticPaymentInstruction
  extends IAsaasWebhookBase {
  event: Extract<
    `${PixAutomaticWebhook}`,
    `PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_${string}`
  >;
  paymentInstruction: IPixAutomaticPaymentInstructionResponse;
}

export interface IAsaasWebhookPixAutomaticEligibility
  extends IAsaasWebhookBase {
  event: `${PixAutomaticWebhook.PIX_AUTOMATIC_RECURRING_ELIGIBILITY_UPDATED}`;
  eligibility: {
    status: 'ELIGIBLE' | 'INELIGIBLE';
    ineligibleReasons: string[];
  };
}

export interface IAsaasWebhookPixCredit extends IAsaasWebhookBase {
  event: `${PixCreditWebhook}`;
  pix: IPixTransactionDetails;
}

export type IAsaasWebhook =
  | IAsaasWebhookAccessToken
  | IAsaasWebhookAccountStatus
  | IAsaasWebhookBalance
  | IAsaasWebhookBill
  | IAsaasWebhookCheckout
  | IAsaasWebhookInternalTransfer
  | IAsaasWebhookInvoice
  | IAsaasWebhookPayment
  | IAsaasWebhookPhoneRecharge
  | IAsaasWebhookPixAutomaticAuthorization
  | IAsaasWebhookPixAutomaticEligibility
  | IAsaasWebhookPixAutomaticPaymentInstruction
  | IAsaasWebhookPixCredit
  | IAsaasWebhookReceivable
  | IAsaasWebhookSubscription
  | IAsaasWebhookTransfer;
