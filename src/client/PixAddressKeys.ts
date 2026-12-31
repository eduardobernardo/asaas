import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import {
  ICreatePixAddressKeyParams,
  IExternalPixAddressKeyResponse,
  IGetExternalPixAddressKeyParams,
  IListPixAddressKeysParams,
  IListPixAddressKeysResponse,
  IPixAddressKeyResponse,
  IPixTokenBucketResponse,
} from '../types/PixTypes';
import { BaseAPI } from './BaseAPI';

export class PixAddressKeysAPI extends BaseAPI {
  async create(
    params: ICreatePixAddressKeyParams = { type: 'EVP' },
  ): Promise<IPixAddressKeyResponse> {
    return this.request(
      'Erro ao criar a chave Pix:',
      'POST',
      '/pix/addressKeys',
      { body: params },
    );
  }

  list(
    params?: IListPixAddressKeysParams,
  ): AsaasList<IListPixAddressKeysResponse> {
    return this.requestList(
      'Erro ao obter a lista de chaves Pix:',
      '/pix/addressKeys',
      params,
    );
  }

  async getById(id: string): Promise<IPixAddressKeyResponse> {
    return this.request(
      'Erro ao obter a chave Pix:',
      'GET',
      apiPath`/pix/addressKeys/${id}`,
    );
  }

  async delete(id: string): Promise<IPixAddressKeyResponse> {
    return this.request(
      'Erro ao remover a chave Pix:',
      'DELETE',
      apiPath`/pix/addressKeys/${id}`,
    );
  }

  /** Consulta o titular de uma chave Pix de qualquer instituição. */
  async getExternal(
    params: IGetExternalPixAddressKeyParams,
  ): Promise<IExternalPixAddressKeyResponse> {
    return this.request(
      'Erro ao consultar a chave Pix externa:',
      'GET',
      '/pix/addressKeys/external',
      { query: params },
    );
  }

  /** Consulta quantas buscas de chaves Pix ainda estão disponíveis. */
  async tokenBucket(): Promise<IPixTokenBucketResponse> {
    return this.request(
      'Erro ao consultar o limite de consultas de chaves Pix:',
      'GET',
      '/pix/tokenBucket/addressKey',
    );
  }
}
