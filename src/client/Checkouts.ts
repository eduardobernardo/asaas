import { AxiosInstance } from 'axios';
import { APIOptions } from '../types/AsaasTypes';
import {
  ICheckoutResponse,
  ICreateCheckoutParams,
} from '../types/CheckoutTypes';
import { BaseAPI } from './BaseAPI';

export class CheckoutsAPI extends BaseAPI {
  constructor(apiClient: AxiosInstance, options: APIOptions = {}) {
    super(apiClient, options);
  }

  async create(params: ICreateCheckoutParams): Promise<ICheckoutResponse> {
    try {
      const response = await this.apiClient.post('/checkouts', params);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao criar o checkout:');
    }
  }

  async cancel(id: string): Promise<ICheckoutResponse> {
    try {
      const response = await this.apiClient.post(`/checkouts/${id}/cancel`);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao cancelar o checkout:');
    }
  }
}
