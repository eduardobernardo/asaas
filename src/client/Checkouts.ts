import {
  ICheckoutResponse,
  ICreateCheckoutParams,
} from '../types/CheckoutTypes';
import { BaseAPI } from './BaseAPI';

export class CheckoutsAPI extends BaseAPI {
  create(params: ICreateCheckoutParams): Promise<ICheckoutResponse> {
    return this.request(
      this.apiClient.post('/checkouts', params),
      'Erro ao criar o checkout:',
    );
  }

  cancel(id: string): Promise<ICheckoutResponse> {
    return this.request(
      this.apiClient.post(`/checkouts/${id}/cancel`),
      'Erro ao cancelar o checkout:',
    );
  }
}
