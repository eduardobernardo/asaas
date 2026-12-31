import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import { IAsaasDeleteResponse } from '../types/AsaasTypes';
import {
  ICreateWebhookParams,
  IListWebhooksParams,
  IListWebhooksResponse,
  IUpdateWebhookParams,
  IWebhookResponse,
} from '../types/WebhookTypes';
import { BaseAPI } from './BaseAPI';

export class WebhooksAPI extends BaseAPI {
  async create(params?: ICreateWebhookParams): Promise<IWebhookResponse> {
    return this.request(
      'Erro ao criar uma novo webhook:',
      'POST',
      '/webhooks',
      { body: params },
    );
  }

  list(params?: IListWebhooksParams): AsaasList<IListWebhooksResponse> {
    return this.requestList(
      'Erro ao obter a lista de webhooks:',
      '/webhooks',
      params,
    );
  }

  async getById(id: string): Promise<IWebhookResponse> {
    return this.request(
      'Erro ao obter o webhook:',
      'GET',
      apiPath`/webhooks/${id}`,
    );
  }

  async delete(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao deletar o webhook:',
      'DELETE',
      apiPath`/webhooks/${id}`,
    );
  }

  async updateById(
    id: string,
    params?: IUpdateWebhookParams,
  ): Promise<IWebhookResponse> {
    return this.request(
      'Erro ao atualizar o webhook:',
      'PUT',
      apiPath`/webhooks/${id}`,
      { body: params },
    );
  }

  /** Volta a enviar os eventos sem esperar o fim da penalização. */
  async removeBackoff(id: string): Promise<void> {
    return this.request(
      'Erro ao remover a penalização do webhook:',
      'POST',
      apiPath`/webhooks/${id}/removeBackoff`,
      { responseType: 'none' },
    );
  }
}
