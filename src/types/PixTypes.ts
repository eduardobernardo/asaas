import { AsaasDateInput, IAsaasPagination } from './AsaasTypes';
import { PersonType } from './AccountTypes';
import { AsaasQueries, AsaasSchemas, WithId } from './Schemas';
import { PixAddressKeyType } from './TransferTypes';

/* ---------------- ADDRESS KEYS ---------------- */

export type PixAddressKeyStatusType =
  | 'AWAITING_ACTIVATION'
  | 'ACTIVE'
  | 'AWAITING_DELETION'
  | 'AWAITING_ACCOUNT_DELETION'
  | 'DELETED'
  | 'ERROR';

export interface ICreatePixAddressKeyParams {
  /** A API só cria chaves aleatórias. */
  type: 'EVP';
}

export interface IPixAddressKeyResponse {
  id: string;
  key: string;
  type: PixAddressKeyType;
  status: PixAddressKeyStatusType;
  dateCreated: string;
  canBeDeleted: boolean;
  cannotBeDeletedReason?: string | null;
  qrCode?: { encodedImage: string; payload: string } | null;
}

export interface IListPixAddressKeysParams {
  offset?: number;
  limit?: number;
  status?: PixAddressKeyStatusType;
  /** Um ou mais status. */
  statusList?: string;
}

export type IListPixAddressKeysResponse =
  IAsaasPagination<IPixAddressKeyResponse>;

export interface IGetExternalPixAddressKeyParams {
  type: PixAddressKeyType;
  key: string;
}

export interface IExternalPixAddressKeyResponse {
  type: PixAddressKeyType;
  key: string;
  ispb: string;
  ispbName: string;
  financialInstitution?: {
    id: number;
    name: string;
    code: string;
    bank?: { object: string; id: number; code: string; name: string } | null;
  } | null;
  owner: { name: string; cpfCnpj: string };
}

/** Limite de consultas de chaves Pix. */
export interface IPixTokenBucketResponse {
  capacity: number;
  remaining: number;
}

/* ---------------- QR CODES ---------------- */

export type PixQrCodeFinalityType = 'WITHDRAWAL' | 'CHANGE';

export type PixTransactionOriginType =
  | 'MANUAL'
  | 'ADDRESS_KEY'
  | 'STATIC_QRCODE'
  | 'DYNAMIC_QRCODE'
  | 'PAYMENT_INITIATION_SERVICE'
  | 'AUTOMATIC_RECURRING';

export interface IPayPixQrCodeParams {
  qrCode: {
    payload: string;
    /** Somente QR Code Troco. */
    changeValue?: number;
  };
  value: number;
  description?: string;
  scheduleDate?: AsaasDateInput;
}

export interface IPixPayer {
  name: string;
  cpfCnpj: string;
}

export type PixTransactionStatusType =
  AsaasSchemas['PixTransactionGetResponsePixTransactionStatus'];

export type PixTransactionType =
  AsaasSchemas['PixTransactionGetResponsePixTransactionType'];

export interface PixTransactionExternalAccount {
  ispb: string;
  ispbName?: string;
  name: string;
  cpfCnpj: string;
  addressKey?: string | null;
  addressKeyType?: PixAddressKeyType | null;
}

export interface IPixTransaction {
  id: string;
  value: number;
  refundedValue: number;
  dateCreated: string;
  effectiveDate: string;
  status: PixTransactionStatusType;
  type: PixTransactionType;
  chargedFeeValue: number;
  canBeRefunded: boolean;
  canBeCanceled: boolean;
  transferId?: string | null;
  endToEndIdentifier?: string | null;
  finality?: PixQrCodeFinalityType | null;
  changeValue?: number | null;
  scheduledDate?: string | null;
  originType: PixTransactionOriginType;
  conciliationIdentifier?: string | null;
  /** Indica recebimento por QR Code gerado em maquininha. */
  posTerminal?: boolean;
  description?: string | null;
  transactionReceiptUrl?: string | null;
  refundDisabledReason?: string | null;
  refusalReason?: string | null;
  payment?: string | null;
  addressKey?: string | null;
  addressKeyType?: PixAddressKeyType | null;
  externalReference?: string | null;
  originalTransaction?: {
    id: string;
    endToEndIdentifier: string;
    value: number;
    effectiveDate: string;
  } | null;
  externalAccount: PixTransactionExternalAccount;
  qrCode?: {
    payer?: IPixPayer | null;
    conciliationIdentifier?: string | null;
    originalValue?: number;
    dueDate?: string | null;
    interest?: number;
    fine?: number;
    discount?: number;
    expirationDate?: string | null;
    description?: string | null;
  } | null;
}

/** Mesmo tipo de `IPixTransaction`. */
export type IPixTransactionDetails = IPixTransaction;

export type IListPixTransactionsParams = AsaasQueries['GET /pix/transactions'];

export type IListPixTransactionsResponse = IAsaasPagination<IPixTransaction>;

export interface IDecodePixQrCodeParams {
  payload: string;
  /** Somente QR Code Troco. */
  changeValue?: number;
  expectedPaymentDate?: AsaasDateInput;
}

export interface IDecodedPixQrCodeResponse {
  payload: string;
  type: 'STATIC' | 'DYNAMIC' | 'DYNAMIC_WITH_ASAAS_ADDRESS_KEY' | 'COMPOSITE';
  transactionOriginType: PixTransactionOriginType;
  pixKey?: string | null;
  conciliationIdentifier?: string | null;
  dueDate?: string | null;
  expirationDate?: string | null;
  finality?: PixQrCodeFinalityType | null;
  value?: number | null;
  changeValue?: number | null;
  interest?: number | null;
  fine?: number | null;
  discount?: number | null;
  totalValue?: number | null;
  canBePaidWithDifferentValue: boolean;
  canBeModifyChangeValue: boolean;
  receiver: {
    ispb: string;
    ispbName: string;
    name: string;
    tradingName?: string | null;
    cpfCnpj: string;
    personType: PersonType;
    accountType:
      | 'CHECKING_ACCOUNT'
      | 'SALARY_ACCOUNT'
      | 'INVESTIMENT_ACCOUNT'
      | 'PAYMENT_ACCOUNT'
      | 'INSTANT_PAYMENT_ACCOUNT';
  };
  payer?: IPixPayer | null;
  description?: string | null;
  canBePaid: boolean;
  cannotBePaidReason?: string | null;
}

/* ---------------- PIX AUTOMATIC ---------------- */

export type PixAutomaticFrequencyType =
  | 'WEEKLY'
  | 'MONTHLY'
  | 'QUARTERLY'
  | 'SEMIANNUALLY'
  | 'ANNUALLY';

export type PixAutomaticAuthorizationStatusType =
  | 'CREATED'
  | 'ACTIVE'
  | 'CANCELLED'
  | 'REFUSED'
  | 'EXPIRED';

export type PixAutomaticPaymentCreationMode = 'MANUAL' | 'SUBSCRIPTION';

export type PixAutomaticRetryPolicy =
  | 'ALLOW_THREE_IN_SEVEN_DAYS'
  | 'NOT_ALLOWED';

export type PixAutomaticCancellationReason =
  | 'ACCOUNT_CLOSED'
  | 'ALREADY_CONFIRMED_BY_OTHER_FLOW'
  | 'ANALYSIS_EXPIRATION'
  | 'CONFIRMATION_ERROR'
  | 'FRAUD_SUSPECTED'
  | 'OTHER'
  | 'PAYER_DECEASED'
  | 'RECEIVER_COMPANY_CLOSED'
  | 'REQUESTED_BY_COURT_ORDER'
  | 'REQUESTED_BY_PAYER_USER'
  | 'REQUESTED_BY_RECEIVER_USER';

export interface ICreatePixAutomaticAuthorizationParams {
  frequency: PixAutomaticFrequencyType;
  contractId: string;
  customerId: string;
  startDate: AsaasDateInput;
  /** Sem esta data, a autorização tem prazo indeterminado. */
  finishDate?: AsaasDateInput;
  /** Valor fixo das cobranças periódicas. */
  value?: number;
  description?: string;
  /** Primeira cobrança; o pagamento dela ativa a autorização. */
  immediateQrCode: {
    expirationSeconds: number;
    originalValue: number;
    pixKey?: string;
    description?: string;
  };
  minLimitValue?: number;
  /** Com `SUBSCRIPTION`, as cobranças são geradas por uma assinatura. */
  paymentCreationMode?: PixAutomaticPaymentCreationMode;
  retryPolicy?: PixAutomaticRetryPolicy;
}

export interface IPixAutomaticAuthorizationResponse {
  id: string;
  status: PixAutomaticAuthorizationStatusType;
  customerId: string;
  frequency: PixAutomaticFrequencyType;
  startDate: string;
  finishDate?: string | null;
  value?: number | null;
  contractId?: string;
  description?: string | null;
  minLimitValue?: number | null;
  cancellationDate?: string | null;
  cancellationReason?: PixAutomaticCancellationReason | null;
  endToEndIdentifier?: string | null;
  /** Copia e cola do QR Code. */
  payload?: string | null;
  encodedImage?: string | null;
  immediateQrCode?: {
    conciliationIdentifier: string;
    expirationDate: string;
  } | null;
  originType?:
    | 'IMMEDIATE_PAYMENT_AND_RECURRING_QR_CODE'
    | 'PAYMENT_AND_RECURRING_OFFER_QR_CODE';
  subscriptionId?: string | null;
  paymentCreationMode?: PixAutomaticPaymentCreationMode;
  retryPolicy?: PixAutomaticRetryPolicy;
}

export interface IListPixAutomaticAuthorizationsParams {
  offset?: number;
  limit?: number;
  status?: PixAutomaticAuthorizationStatusType;
  customerId?: string;
  subscriptionId?: string;
}

export type IListPixAutomaticAuthorizationsResponse =
  IAsaasPagination<IPixAutomaticAuthorizationResponse>;

export type PixAutomaticPaymentInstructionStatusType =
  | 'AWAITING_REQUEST'
  | 'SCHEDULED'
  | 'DONE'
  | 'CANCELLED'
  | 'REFUSED';

export interface IPixAutomaticPaymentInstructionResponse {
  id: string;
  status: PixAutomaticPaymentInstructionStatusType;
  dueDate: string;
  paymentId: string;
  authorization: {
    id: string;
    endToEndIdentifier?: string | null;
    customerId?: string;
  };
  endToEndIdentifier?: string | null;
  purpose?: 'RETRY_AFTER_DUE_DATE' | 'SCHEDULE';
  refusalReason?: string | null;
  retryAttempt?: number | null;
}

export interface IListPixAutomaticPaymentInstructionsParams {
  authorizationId?: string;
  customerId?: string;
  paymentId?: string;
  status?: PixAutomaticPaymentInstructionStatusType;
}

export type IListPixAutomaticPaymentInstructionsResponse =
  IAsaasPagination<IPixAutomaticPaymentInstructionResponse>;

export interface IRetryPixAutomaticPaymentInstructionParams {
  dueDate: AsaasDateInput;
}

/* ---------------- PIX RECURRING ---------------- */

export type IPixRecurringResponse = WithId<
  AsaasSchemas['PixRecurringTransactionGetResponseDTO']
>;

export type IListPixRecurringParams =
  AsaasQueries['GET /pix/transactions/recurrings'];

export type IListPixRecurringResponse = IAsaasPagination<IPixRecurringResponse>;

export type IPixRecurringItemResponse = WithId<
  AsaasSchemas['PixRecurringTransactionGetItemResponseDTO']
>;

export type IListPixRecurringItemsResponse =
  IAsaasPagination<IPixRecurringItemResponse>;
