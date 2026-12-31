import { AsaasList } from '../http/paginate';
import {
  IAccountResponse,
  IAccountResponseWithApiKey,
  ICreateAccountParams,
  IListAccountsParams,
  IListAccountsResponse,
} from '../types/AccountTypes';
import { BaseAPI } from './BaseAPI';

export class AccountsAPI extends BaseAPI {
  // apiKey é retornada apenas na criação
  async create(
    params?: ICreateAccountParams,
  ): Promise<IAccountResponseWithApiKey> {
    return this.request('Erro ao criar subconta:', 'POST', '/accounts', {
      body: params,
    });
  }

  list(params?: IListAccountsParams): AsaasList<IListAccountsResponse> {
    return this.requestList(
      'Erro ao obter a lista de subcontas:',
      '/accounts',
      params,
    );
  }

  async getById(id: string): Promise<IAccountResponse> {
    return this.request('Erro ao obter a subconta:', 'GET', `/accounts/${id}`);
  }
}
