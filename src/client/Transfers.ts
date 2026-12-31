import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import {
  ICreateInternalTransferParams,
  ICreateTransferParams,
  IListTransfersParams,
  IListTransfersResponse,
  ITransferResponse,
} from '../types/TransferTypes';
import { BaseAPI } from './BaseAPI';

export class TransfersAPI extends BaseAPI {
  async create(params?: ICreateTransferParams): Promise<ITransferResponse> {
    return this.request(
      'Erro ao criar uma transferência para outra conta:',
      'POST',
      '/transfers',
      { body: params },
    );
  }

  list(params?: IListTransfersParams): AsaasList<IListTransfersResponse> {
    return this.requestList(
      'Erro ao obter a lista de transferências:',
      '/transfers',
      params,
    );
  }

  async createInternal(
    params?: ICreateInternalTransferParams,
  ): Promise<ITransferResponse> {
    return this.request(
      'Erro ao criar uma transferência para conta Asaas:',
      'POST',
      `/transfers/`,
      { body: params },
    );
  }

  async getById(id: string): Promise<ITransferResponse> {
    return this.request(
      'Erro ao obter a transferência:',
      'GET',
      apiPath`/transfers/${id}`,
    );
  }

  async cancel(id: string): Promise<ITransferResponse> {
    return this.request(
      'Erro ao cancelar a transferência:',
      'POST',
      apiPath`/transfers/${id}/cancel`,
    );
  }
}
