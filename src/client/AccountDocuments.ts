import { apiPath } from '../http/api-path';
import { toFormData } from '../http/form-data';
import {
  IAccountDocumentResponse,
  IAccountDocumentsResponse,
  ISendAccountDocumentParams,
  IUpdateAccountDocumentParams,
} from '../types/AccountTypes';
import { IAsaasDeleteResponse } from '../types/AsaasTypes';
import { BaseAPI } from './BaseAPI';

/** Envio de documentos de contas White Label. */
export class AccountDocumentsAPI extends BaseAPI {
  /** Documentos pedidos à conta e a situação de cada um. */
  async list(): Promise<IAccountDocumentsResponse> {
    return this.request(
      'Erro ao obter os documentos da conta:',
      'GET',
      '/myAccount/documents',
    );
  }

  /** `id` é o do grupo de documentos retornado por `list`. */
  async send(
    id: string,
    params: ISendAccountDocumentParams,
  ): Promise<IAccountDocumentResponse> {
    return this.request(
      'Erro ao enviar o documento:',
      'POST',
      apiPath`/myAccount/documents/${id}`,
      { body: toFormData(params) },
    );
  }

  async getFileById(id: string): Promise<IAccountDocumentResponse> {
    return this.request(
      'Erro ao obter o documento enviado:',
      'GET',
      apiPath`/myAccount/documents/files/${id}`,
    );
  }

  async updateFile(
    id: string,
    params: IUpdateAccountDocumentParams,
  ): Promise<IAccountDocumentResponse> {
    return this.request(
      'Erro ao atualizar o documento enviado:',
      'POST',
      apiPath`/myAccount/documents/files/${id}`,
      { body: toFormData(params) },
    );
  }

  async deleteFile(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao remover o documento enviado:',
      'DELETE',
      apiPath`/myAccount/documents/files/${id}`,
    );
  }
}
