import { IAsaasPagination } from './AsaasTypes';
import { IAsaasFile } from './InputTypes';
import { AsaasQueries, AsaasSchemas, WithId } from './Schemas';

export type ICreatePaymentDunningParams = Omit<
  AsaasSchemas['PaymentDunningSaveRequestDTO'],
  'documents'
> & {
  /** Nota fiscal e/ou contrato com firma reconhecida. */
  documents?: IAsaasFile | IAsaasFile[];
};

export interface IResendPaymentDunningDocumentsParams {
  documents: IAsaasFile | IAsaasFile[];
}

export type IPaymentDunningResponse = WithId<
  AsaasSchemas['PaymentDunningShowResponseDTO']
>;

export type IListPaymentDunningsParams = AsaasQueries['GET /paymentDunnings'];

export type IListPaymentDunningsResponse =
  IAsaasPagination<IPaymentDunningResponse>;

export type IListPaymentsAvailableForDunningResponse = IAsaasPagination<
  AsaasSchemas['PaymentDunningPaymentsAvailableForDunningResponseDataDTO']
>;

export interface ISimulatePaymentDunningParams {
  /** Identificador da cobrança. */
  payment: string;
}

export type ISimulatePaymentDunningResponse =
  AsaasSchemas['PaymentDunningSimulateResponseDTO'];

export type IListPaymentDunningHistoryResponse = IAsaasPagination<
  AsaasSchemas['PaymentDunningListHistoryResponseDataDTO']
>;

export type IListPaymentDunningPartialPaymentsResponse = IAsaasPagination<
  AsaasSchemas['PaymentDunningListPartialPaymentsResponseDataDTO']
>;
