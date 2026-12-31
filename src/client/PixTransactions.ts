import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import {
  IListPixTransactionsParams,
  IListPixTransactionsResponse,
  IPixTransaction,
} from '../types/PixTypes';
import { BaseAPI } from './BaseAPI';

export class PixTransactionsAPI extends BaseAPI {
  list(
    params?: IListPixTransactionsParams,
  ): AsaasList<IListPixTransactionsResponse> {
    return this.requestList(
      'Erro ao obter a lista de transações Pix:',
      '/pix/transactions',
      params,
    );
  }

  async getById(id: string): Promise<IPixTransaction> {
    return this.request(
      'Erro ao obter o transação Pix:',
      'GET',
      apiPath`/pix/transactions/${id}`,
    );
  }

  async cancel(id: string): Promise<IPixTransaction> {
    return this.request(
      'Erro ao cancelar o transação Pix:',
      'POST',
      apiPath`/pix/transactions/${id}/cancel`,
    );
  }
}
