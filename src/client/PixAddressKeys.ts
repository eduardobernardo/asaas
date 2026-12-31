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
  create(
    params: ICreatePixAddressKeyParams = { type: 'EVP' },
  ): Promise<IPixAddressKeyResponse> {
    return this.request(
      this.apiClient.post('/pix/addressKeys', params),
      'Erro ao criar a chave Pix:',
    );
  }

  list(
    params?: IListPixAddressKeysParams,
  ): Promise<IListPixAddressKeysResponse> {
    return this.request(
      this.apiClient.get('/pix/addressKeys', { params }),
      'Erro ao obter a lista de chaves Pix:',
    );
  }

  getById(id: string): Promise<IPixAddressKeyResponse> {
    return this.request(
      this.apiClient.get(`/pix/addressKeys/${id}`),
      'Erro ao obter a chave Pix:',
    );
  }

  delete(id: string): Promise<IPixAddressKeyResponse> {
    return this.request(
      this.apiClient.delete(`/pix/addressKeys/${id}`),
      'Erro ao remover a chave Pix:',
    );
  }

  /** Consulta o titular de uma chave Pix de qualquer instituição. */
  getExternal(
    params: IGetExternalPixAddressKeyParams,
  ): Promise<IExternalPixAddressKeyResponse> {
    return this.request(
      this.apiClient.get('/pix/addressKeys/external', { params }),
      'Erro ao consultar a chave Pix externa:',
    );
  }

  /** Consulta quantas buscas de chaves Pix ainda estão disponíveis. */
  tokenBucket(): Promise<IPixTokenBucketResponse> {
    return this.request(
      this.apiClient.get('/pix/tokenBucket/addressKey'),
      'Erro ao consultar o limite de consultas de chaves Pix:',
    );
  }
}
