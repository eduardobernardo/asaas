import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import { IListParams } from '../types/AsaasTypes';
import {
  IListPixRecurringItemsResponse,
  IListPixRecurringParams,
  IListPixRecurringResponse,
  IPixRecurringItemResponse,
  IPixRecurringResponse,
} from '../types/PixTypes';
import { BaseAPI } from './BaseAPI';

export class PixRecurringAPI extends BaseAPI {
  list(params?: IListPixRecurringParams): AsaasList<IListPixRecurringResponse> {
    return this.requestList(
      'Erro ao obter a lista de recorrências Pix:',
      '/pix/transactions/recurrings',
      params,
    );
  }

  async getById(id: string): Promise<IPixRecurringResponse> {
    return this.request(
      'Erro ao obter a recorrência Pix:',
      'GET',
      apiPath`/pix/transactions/recurrings/${id}`,
    );
  }

  async cancel(id: string): Promise<IPixRecurringResponse> {
    return this.request(
      'Erro ao cancelar a recorrência Pix:',
      'POST',
      apiPath`/pix/transactions/recurrings/${id}/cancel`,
    );
  }

  listItems(
    id: string,
    params?: IListParams,
  ): AsaasList<IListPixRecurringItemsResponse> {
    return this.requestList(
      'Erro ao obter os itens da recorrência Pix:',
      () => apiPath`/pix/transactions/recurrings/${id}/items`,
      params,
    );
  }

  async cancelItem(itemId: string): Promise<IPixRecurringItemResponse> {
    return this.request(
      'Erro ao cancelar o item da recorrência Pix:',
      'POST',
      apiPath`/pix/transactions/recurrings/items/${itemId}/cancel`,
    );
  }
}
