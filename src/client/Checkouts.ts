import { apiPath } from '../http/api-path';
import {
  ICheckoutResponse,
  ICreateCheckoutParams,
} from '../types/CheckoutTypes';
import { BaseAPI } from './BaseAPI';

export class CheckoutsAPI extends BaseAPI {
  async create(params: ICreateCheckoutParams): Promise<ICheckoutResponse> {
    return this.request('Erro ao criar o checkout:', 'POST', '/checkouts', {
      body: params,
    });
  }

  async cancel(id: string): Promise<ICheckoutResponse> {
    return this.request(
      'Erro ao cancelar o checkout:',
      'POST',
      apiPath`/checkouts/${id}/cancel`,
    );
  }
}
