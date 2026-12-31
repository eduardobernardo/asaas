import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import {
  IListPaidSplitsParams,
  IListPaidSplitsResponse,
  IListReceivedSplitsParams,
  IListReceivedSplitsResponse,
  IPaidSplitResponse,
  IReceivedSplitResponse,
} from '../types/SplitTypes';
import { BaseAPI } from './BaseAPI';

export class SplitsAPI extends BaseAPI {
  listPaid(params?: IListPaidSplitsParams): AsaasList<IListPaidSplitsResponse> {
    return this.requestList(
      'Erro ao obter a lista de splits pagos:',
      '/payments/splits/paid',
      params,
    );
  }

  async getPaidById(id: string): Promise<IPaidSplitResponse> {
    return this.request(
      'Erro ao obter o split pago:',
      'GET',
      apiPath`/payments/splits/paid/${id}`,
    );
  }

  listReceived(
    params?: IListReceivedSplitsParams,
  ): AsaasList<IListReceivedSplitsResponse> {
    return this.requestList(
      'Erro ao obter a lista de splits recebidos:',
      '/payments/splits/received',
      params,
    );
  }

  async getReceivedById(id: string): Promise<IReceivedSplitResponse> {
    return this.request(
      'Erro ao obter o split recebido:',
      'GET',
      apiPath`/payments/splits/received/${id}`,
    );
  }
}
