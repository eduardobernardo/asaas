import { AxiosInstance } from 'axios';
import { APIOptions } from '../types/AsaasTypes';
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
  constructor(apiClient: AxiosInstance, options: APIOptions = {}) {
    super(apiClient, options);
  }

  async create(
    params: ICreatePixAddressKeyParams = { type: 'EVP' },
  ): Promise<IPixAddressKeyResponse> {
    try {
      const response = await this.apiClient.post('/pix/addressKeys', params);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao criar a chave Pix:');
    }
  }

  async list(
    params?: IListPixAddressKeysParams,
  ): Promise<IListPixAddressKeysResponse> {
    try {
      const response = await this.apiClient.get('/pix/addressKeys', { params });
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao obter a lista de chaves Pix:');
    }
  }

  async getById(id: string): Promise<IPixAddressKeyResponse> {
    try {
      const response = await this.apiClient.get(`/pix/addressKeys/${id}`);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao obter a chave Pix:');
    }
  }

  async delete(id: string): Promise<IPixAddressKeyResponse> {
    try {
      const response = await this.apiClient.delete(`/pix/addressKeys/${id}`);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao remover a chave Pix:');
    }
  }

  /** Consulta o titular de uma chave Pix de qualquer instituição. */
  async getExternal(
    params: IGetExternalPixAddressKeyParams,
  ): Promise<IExternalPixAddressKeyResponse> {
    try {
      const response = await this.apiClient.get('/pix/addressKeys/external', {
        params,
      });
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao consultar a chave Pix externa:');
    }
  }

  /** Consulta quantas buscas de chaves Pix ainda estão disponíveis. */
  async tokenBucket(): Promise<IPixTokenBucketResponse> {
    try {
      const response = await this.apiClient.get('/pix/tokenBucket/addressKey');
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao consultar o limite de consultas de chaves Pix:',
      );
    }
  }
}
