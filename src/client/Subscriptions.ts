import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import {
  IAsaasDeleteResponse,
  ICreateSubscriptionInvoiceSettingsParams,
  ICreateSubscriptionParams,
  ICreateSubscriptionWithCreditCardParams,
  IListSubscriptionInvoicesParams,
  IListSubscriptionPaymentsParams,
  IListSubscriptionPaymentsResponse,
  IListSubscriptionsParams,
  IListSubscriptionsResponse,
  ISubscription,
  ISubscriptionInvoiceSettings,
  ISubscriptionPaymentBookParams,
  IUpdateSubscriptionCreditCardParams,
  IUpdateSubscriptionInvoiceSettingsParams,
  IUpdateSubscriptionParams,
} from '../types/AsaasTypes';
import { IListInvoicesResponse } from '../types/InvoiceTypes';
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
      apiPath`/subscriptions/${id}`,
    );
  }

  getPayments(
    id: string,
    params?: IListSubscriptionPaymentsParams,
  ): AsaasList<IListSubscriptionPaymentsResponse> {
    return this.requestList(
      'Erro ao obter as cobranças da assinatura:',
      () => apiPath`/subscriptions/${id}/payments`,
      params,
    );
  }

  async delete(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao deletar a assinatura:',
      'DELETE',
      apiPath`/subscriptions/${id}`,
    );
  }

  async updateById(
    id: string,
    params?: IUpdateSubscriptionParams,
  ): Promise<ISubscription> {
    return this.request(
      'Erro ao atualizar a assinatura:',
      'POST',
      apiPath`/subscriptions/${id}`,
      { body: params },
    );
  }

  /** Troca o cartão sem fazer uma cobrança. */
  async updateCreditCard(
    id: string,
    params: IUpdateSubscriptionCreditCardParams,
  ): Promise<ISubscription> {
    return this.request(
      'Erro ao atualizar o cartão da assinatura:',
      'POST',
      apiPath`/subscriptions/${id}/updateCreditCard`,
      { body: params },
    );
  }

  /** Carnê em PDF. */
  async paymentBook(
    id: string,
    params?: ISubscriptionPaymentBookParams,
  ): Promise<Uint8Array> {
    return this.request(
      'Erro ao gerar o carnê da assinatura:',
      'GET',
      apiPath`/subscriptions/${id}/paymentBook`,
      { query: params, responseType: 'bytes' },
    );
  }

  getInvoices(
    id: string,
    params?: IListSubscriptionInvoicesParams,
  ): AsaasList<IListInvoicesResponse> {
    return this.requestList(
      'Erro ao obter as notas fiscais da assinatura:',
      () => apiPath`/subscriptions/${id}/invoices`,
      params,
    );
  }

  async invoiceSettings(id: string): Promise<ISubscriptionInvoiceSettings> {
    return this.request(
      'Erro ao obter a configuração de notas fiscais da assinatura:',
      'GET',
      apiPath`/subscriptions/${id}/invoiceSettings`,
    );
  }

  async createInvoiceSettings(
    id: string,
    params: ICreateSubscriptionInvoiceSettingsParams,
  ): Promise<ISubscriptionInvoiceSettings> {
    return this.request(
      'Erro ao criar a configuração de notas fiscais da assinatura:',
      'POST',
      apiPath`/subscriptions/${id}/invoiceSettings`,
      { body: params },
    );
  }

  async updateInvoiceSettings(
    id: string,
    params: IUpdateSubscriptionInvoiceSettingsParams,
  ): Promise<ISubscriptionInvoiceSettings> {
    return this.request(
      'Erro ao atualizar a configuração de notas fiscais da assinatura:',
      'PUT',
      apiPath`/subscriptions/${id}/invoiceSettings`,
      { body: params },
    );
  }

  async deleteInvoiceSettings(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao remover a configuração de notas fiscais da assinatura:',
      'DELETE',
      apiPath`/subscriptions/${id}/invoiceSettings`,
    );
  }
}
