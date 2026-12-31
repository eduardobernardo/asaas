import { AsaasList } from '../http/paginate';
import {
  IListFinancialTransactionsParams,
  IListFinancialTransactionsResponse,
} from '../types/FinanceTypes';
import { BaseAPI } from './BaseAPI';

export class FinancialTransactionsAPI extends BaseAPI {
  list(
    params?: IListFinancialTransactionsParams,
  ): AsaasList<IListFinancialTransactionsResponse> {
    return this.requestList(
      'Erro ao obter o extrato:',
      '/financialTransactions',
      params,
    );
  }
}
