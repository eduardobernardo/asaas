import { IAsaasPagination } from './AsaasTypes';
import { AsaasQueries, AsaasSchemas, WithId } from './Schemas';

export interface IBalanceResponse {
  balance: number;
}

export interface IPaymentStatisticsParams {
  customer?: string;
  billingType?:
    | 'BOLETO'
    | 'CREDIT_CARD'
    | 'TRANSFER'
    | 'DEPOSIT'
    | 'DEBIT_CARD'
    | 'PIX';
  status?: 'PENDING' | 'RECEIVED' | 'CONFIRMED' | 'OVERDUE';
  anticipated?: boolean;
  'dateCreated[ge]'?: string;
  'dateCreated[le]'?: string;
  'dueDate[ge]'?: string;
  'dueDate[le]'?: string;
  'estimatedCreditDate[ge]'?: string;
  'estimatedCreditDate[le]'?: string;
  externalReference?: string;
}

export interface IPaymentStatisticsResponse {
  quantity: number;
  value: number;
  netValue: number;
}

export interface ISplitStatisticsResponse {
  /** Valores a receber. */
  income: number;
  /** Valores a enviar. */
  value: number;
}

export type IFinancialTransactionResponse = WithId<
  AsaasSchemas['FinancialTransactionGetResponseDTO']
>;

export type IListFinancialTransactionsParams =
  AsaasQueries['GET /financialTransactions'];

export type IListFinancialTransactionsResponse =
  IAsaasPagination<IFinancialTransactionResponse>;
