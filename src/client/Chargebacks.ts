import { apiPath } from '../http/api-path';
import { toFormData } from '../http/form-data';
import { AsaasList } from '../http/paginate';
import {
  IChargebackResponse,
  IDisputeChargebackParams,
  IDisputeChargebackResponse,
  IListChargebacksParams,
  IListChargebacksResponse,
} from '../types/ChargebackTypes';
import { BaseAPI } from './BaseAPI';

export class ChargebacksAPI extends BaseAPI {
  list(params?: IListChargebacksParams): AsaasList<IListChargebacksResponse> {
    return this.requestList(
      'Erro ao obter a lista de chargebacks:',
      '/chargebacks/',
      params,
    );
  }

  async getByPaymentId(paymentId: string): Promise<IChargebackResponse> {
    return this.request(
      'Erro ao obter o chargeback da cobrança:',
      'GET',
      apiPath`/payments/${paymentId}/chargeback`,
    );
  }

  async dispute(
    id: string,
    params: IDisputeChargebackParams,
  ): Promise<IDisputeChargebackResponse> {
    return this.request(
      'Erro ao criar a disputa do chargeback:',
      'POST',
      apiPath`/chargebacks/${id}/dispute`,
      { body: toFormData(params) },
    );
  }
}
