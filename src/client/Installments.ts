import { AsaasList } from '../http/paginate';
import {
  IAsaasDeleteResponse,
  IAsaasPaymentBoletoResponse,
  IAsaasPaymentInstallment,
  IAsaasPaymentResponse,
  IInstallmentsParams,
  IListAsaasInstallmentsResponse,
  IListInstallmentsParams,
} from '../types/AsaasTypes';
import { BaseAPI } from './BaseAPI';

export class InstallmentsAPI extends BaseAPI {
  list(
    params?: IListInstallmentsParams,
  ): AsaasList<IListAsaasInstallmentsResponse> {
    return this.requestList(
      'Erro ao obter a lista de cobranças:',
      '/installments',
      params,
    );
  }

  async getById(id: string): Promise<IAsaasPaymentInstallment> {
    return this.request(
      'Erro ao obter a cobrança:',
      'GET',
      `/installments/${id}`,
    );
  }

  async paymentBook(
    id: string,
    params?: IInstallmentsParams,
  ): Promise<IAsaasPaymentBoletoResponse> {
    return this.request(
      'Erro ao obter a linha digiável do boleto da cobrança:',
      'GET',
      `/installments/${id}/paymentBook`,
      { query: params },
    );
  }

  async delete(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao deletar o parcelamento:',
      'DELETE',
      `/installments/${id}`,
    );
  }

  async refund(id: string): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao estornar o parcelamento:',
      'POST',
      `/installments/${id}/refund`,
    );
  }
}
