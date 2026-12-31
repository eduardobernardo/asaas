import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import {
  ICreateMobilePhoneRechargeParams,
  IListMobilePhoneRechargesParams,
  IListMobilePhoneRechargesResponse,
  IMobilePhoneProviderResponse,
  IMobilePhoneRechargeResponse,
} from '../types/MobilePhoneRechargeTypes';
import { BaseAPI } from './BaseAPI';

export class MobilePhoneRechargesAPI extends BaseAPI {
  async create(
    params: ICreateMobilePhoneRechargeParams,
  ): Promise<IMobilePhoneRechargeResponse> {
    return this.request(
      'Erro ao solicitar a recarga de celular:',
      'POST',
      '/mobilePhoneRecharges',
      { body: params },
    );
  }

  list(
    params?: IListMobilePhoneRechargesParams,
  ): AsaasList<IListMobilePhoneRechargesResponse> {
    return this.requestList(
      'Erro ao obter a lista de recargas de celular:',
      '/mobilePhoneRecharges',
      params,
    );
  }

  async getById(id: string): Promise<IMobilePhoneRechargeResponse> {
    return this.request(
      'Erro ao obter a recarga de celular:',
      'GET',
      apiPath`/mobilePhoneRecharges/${id}`,
    );
  }

  async cancel(id: string): Promise<IMobilePhoneRechargeResponse> {
    return this.request(
      'Erro ao cancelar a recarga de celular:',
      'POST',
      apiPath`/mobilePhoneRecharges/${id}/cancel`,
    );
  }

  /** Operadora do número e valores disponíveis para recarga. */
  async provider(phoneNumber: string): Promise<IMobilePhoneProviderResponse> {
    return this.request(
      'Erro ao obter a operadora do número:',
      'GET',
      apiPath`/mobilePhoneRecharges/${phoneNumber}/provider`,
    );
  }
}
