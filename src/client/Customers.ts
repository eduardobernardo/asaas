import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import {
  IAsaasCustomer,
  IAsaasCustomerResponse,
  IAsaasDeleteResponse,
  IListAsaasCustomerResponse,
  IListCustomersParams,
  IListParams,
} from '../types/AsaasTypes';
import { IListNotificationsResponse } from '../types/NotificationTypes';
import { BaseAPI } from './BaseAPI';

export class CustomersAPI extends BaseAPI {
  async new(customerData: IAsaasCustomer): Promise<IAsaasCustomerResponse> {
    return this.request('Erro ao criar o cliente:', 'POST', '/customers', {
      body: customerData,
    });
  }

  list(params?: IListCustomersParams): AsaasList<IListAsaasCustomerResponse> {
    return this.requestList(
      'Erro ao obter a lista de clientes:',
      '/customers',
      params,
    );
  }

  async getById(id: string): Promise<IAsaasCustomerResponse> {
    return this.request(
      'Erro ao obter o cliente:',
      'GET',
      apiPath`/customers/${id}`,
    );
  }

  async delete(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao deletar o cliente:',
      'DELETE',
      apiPath`/customers/${id}`,
    );
  }

  async restore(id: string): Promise<IAsaasCustomerResponse> {
    return this.request(
      'Erro ao restaurar o cliente:',
      'POST',
      apiPath`/customers/${id}/restore`,
    );
  }

  async updateById(
    id: string,
    customerData: IAsaasCustomer,
  ): Promise<IAsaasCustomerResponse> {
    return this.request(
      'Erro ao atualizar o cliente:',
      'POST',
      apiPath`/customers/${id}`,
      { body: customerData },
    );
  }

  getNotifications(
    id: string,
    params?: IListParams,
  ): AsaasList<IListNotificationsResponse> {
    return this.requestList(
      'Erro ao obter as notificações do cliente:',
      () => apiPath`/customers/${id}/notifications`,
      params,
    );
  }
}
