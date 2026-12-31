import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import {
  IBillResponse,
  ICreateBillParams,
  IListBillsParams,
  IListBillsResponse,
  IListSimulateBillParams,
  ISimulateBillResponse,
} from '../types/BillTypes';
import { BaseAPI } from './BaseAPI';

export class BillAPI extends BaseAPI {
  async create(params?: ICreateBillParams): Promise<IBillResponse> {
    return this.request(
      'Erro ao criar um pagamento de conta:',
      'POST',
      '/bill',
      { body: params },
    );
  }

  list(params?: IListBillsParams): AsaasList<IListBillsResponse> {
    return this.requestList(
      'Erro ao obter a lista de pagamento de contas:',
      '/bill',
      params,
    );
  }

  async simulate(
    params?: IListSimulateBillParams,
  ): Promise<ISimulateBillResponse> {
    return this.request(
      'Erro ao simular o pagamento de contas:',
      'POST',
      `/bill/simulate`,
      { body: params },
    );
  }

  async getById(id: string): Promise<IBillResponse> {
    return this.request(
      'Erro ao obter o pagamento de contas:',
      'GET',
      apiPath`/bill/${id}`,
    );
  }

  async cancel(id: string): Promise<IBillResponse> {
    return this.request(
      'Erro ao cancelar o pagamento de contas:',
      'POST',
      apiPath`/bill/${id}/cancel`,
    );
  }
}
