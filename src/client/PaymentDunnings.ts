import { apiPath } from '../http/api-path';
import { toFormData } from '../http/form-data';
import { AsaasList } from '../http/paginate';
import { IListParams } from '../types/AsaasTypes';
import {
  ICreatePaymentDunningParams,
  IListPaymentDunningHistoryResponse,
  IListPaymentDunningPartialPaymentsResponse,
  IListPaymentDunningsParams,
  IListPaymentDunningsResponse,
  IListPaymentsAvailableForDunningResponse,
  IPaymentDunningResponse,
  IResendPaymentDunningDocumentsParams,
  ISimulatePaymentDunningParams,
  ISimulatePaymentDunningResponse,
} from '../types/PaymentDunningTypes';
import { BaseAPI } from './BaseAPI';

export class PaymentDunningsAPI extends BaseAPI {
  async create(
    params: ICreatePaymentDunningParams,
  ): Promise<IPaymentDunningResponse> {
    return this.request(
      'Erro ao criar a negativação:',
      'POST',
      '/paymentDunnings',
      { body: toFormData(params) },
    );
  }

  list(
    params?: IListPaymentDunningsParams,
  ): AsaasList<IListPaymentDunningsResponse> {
    return this.requestList(
      'Erro ao obter a lista de negativações:',
      '/paymentDunnings',
      params,
    );
  }

  listAvailablePayments(
    params?: IListParams,
  ): AsaasList<IListPaymentsAvailableForDunningResponse> {
    return this.requestList(
      'Erro ao obter as cobranças disponíveis para negativação:',
      '/paymentDunnings/paymentsAvailableForDunning',
      params,
    );
  }

  async simulate(
    params: ISimulatePaymentDunningParams,
  ): Promise<ISimulatePaymentDunningResponse> {
    return this.request(
      'Erro ao simular a negativação:',
      'POST',
      '/paymentDunnings/simulate',
      { query: params },
    );
  }

  async getById(id: string): Promise<IPaymentDunningResponse> {
    return this.request(
      'Erro ao obter a negativação:',
      'GET',
      apiPath`/paymentDunnings/${id}`,
    );
  }

  async cancel(id: string): Promise<IPaymentDunningResponse> {
    return this.request(
      'Erro ao cancelar a negativação:',
      'POST',
      apiPath`/paymentDunnings/${id}/cancel`,
    );
  }

  async resendDocuments(
    id: string,
    params: IResendPaymentDunningDocumentsParams,
  ): Promise<IPaymentDunningResponse> {
    return this.request(
      'Erro ao reenviar os documentos da negativação:',
      'POST',
      apiPath`/paymentDunnings/${id}/documents`,
      { body: toFormData(params) },
    );
  }

  getHistory(
    id: string,
    params?: IListParams,
  ): AsaasList<IListPaymentDunningHistoryResponse> {
    return this.requestList(
      'Erro ao obter o histórico da negativação:',
      () => apiPath`/paymentDunnings/${id}/history`,
      params,
    );
  }

  getPartialPayments(
    id: string,
    params?: IListParams,
  ): AsaasList<IListPaymentDunningPartialPaymentsResponse> {
    return this.requestList(
      'Erro ao obter os pagamentos recebidos da negativação:',
      () => apiPath`/paymentDunnings/${id}/partialPayments`,
      params,
    );
  }
}
