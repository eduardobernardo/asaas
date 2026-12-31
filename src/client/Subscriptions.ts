import { AsaasList } from '../http/paginate';
import {
  IAsaasDeleteResponse,
  IListSubscriptionPaymentsResponse,
  ISubscription,
  ICreateSubscriptionParams,
  IUpdateSubscriptionParams,
  IListSubscriptionsResponse,
  IListSubscriptionsParams,
  ICreateSubscriptionWithCreditCardParams,
} from '../types/AsaasTypes';
import { BaseAPI } from './BaseAPI';

export class SubscriptionsAPI extends BaseAPI {
  async create(
    params?:
      | ICreateSubscriptionParams
      | ICreateSubscriptionWithCreditCardParams,
  ): Promise<ISubscription> {
    return this.request(
      'Erro ao criar uma nova assinatura:',
      'POST',
      '/subscriptions',
      { body: params },
    );
  }

  list(
    params?: IListSubscriptionsParams,
  ): AsaasList<IListSubscriptionsResponse> {
    return this.requestList(
      'Erro ao obter a lista de assinaturas:',
      '/subscriptions',
      params,
    );
  }

  async getById(id: string): Promise<ISubscription> {
    return this.request(
      'Erro ao obter a assinatura:',
      'GET',
      `/subscriptions/${id}`,
    );
  }

  getPayments(id: string): AsaasList<IListSubscriptionPaymentsResponse> {
    return this.requestList(
      'Erro ao obter as cobranças da assinatura:',
      `/subscriptions/${id}/payments`,
    );
  }

  async delete(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao deletar a assinatura:',
      'DELETE',
      `/subscriptions/${id}`,
    );
  }

  async updateById(
    id: string,
    params?: IUpdateSubscriptionParams,
  ): Promise<ISubscription> {
    return this.request(
      'Erro ao atualizar a assinatura:',
      'POST',
      `/subscriptions/${id}`,
      { body: params },
    );
  }
}
