import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import {
  IAccountAccessToken,
  IAccountAccessTokenInfo,
  IAccountResponse,
  IAccountResponseWithApiKey,
  ICreateAccountAccessTokenParams,
  ICreateAccountParams,
  IListAccountAccessTokensResponse,
  IListAccountsParams,
  IListAccountsResponse,
  IUpdateAccountAccessTokenParams,
} from '../types/AccountTypes';
import { IAsaasDeleteResponse } from '../types/AsaasTypes';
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
    return this.request(
      'Erro ao obter a subconta:',
      'GET',
      apiPath`/accounts/${id}`,
    );
  }

  /**
   * Encerra uma subconta que não é White Label. Para as White Label, use
   * `myAccount.delete` com a chave da subconta.
   */
  async delete(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao encerrar a subconta:',
      'DELETE',
      apiPath`/accounts/${id}`,
    );
  }

  async resendActivationLink(id: string): Promise<void> {
    return this.request(
      'Erro ao reenviar o link de ativação da subconta:',
      'POST',
      apiPath`/accounts/${id}/resendActivationLink`,
      { responseType: 'none' },
    );
  }

  async listAccessTokens(
    id: string,
  ): Promise<IListAccountAccessTokensResponse> {
    return this.request(
      'Erro ao obter as chaves de API da subconta:',
      'GET',
      apiPath`/accounts/${id}/accessTokens`,
    );
  }

  /** A `apiKey` só vem nesta resposta. */
  async createAccessToken(
    id: string,
    params: ICreateAccountAccessTokenParams,
  ): Promise<IAccountAccessToken> {
    return this.request(
      'Erro ao criar a chave de API da subconta:',
      'POST',
      apiPath`/accounts/${id}/accessTokens`,
      { body: params },
    );
  }

  async updateAccessToken(
    id: string,
    accessTokenId: string,
    params: IUpdateAccountAccessTokenParams,
  ): Promise<IAccountAccessTokenInfo> {
    return this.request(
      'Erro ao atualizar a chave de API da subconta:',
      'PUT',
      apiPath`/accounts/${id}/accessTokens/${accessTokenId}`,
      { body: params },
    );
  }

  async deleteAccessToken(id: string, accessTokenId: string): Promise<void> {
    return this.request(
      'Erro ao excluir a chave de API da subconta:',
      'DELETE',
      apiPath`/accounts/${id}/accessTokens/${accessTokenId}`,
      { responseType: 'none' },
    );
  }
}
