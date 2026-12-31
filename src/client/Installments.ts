import { AsaasList } from '../http/paginate';
import {
  IAsaasDeleteResponse,
  IAsaasPaymentInstallment,
  ICreateInstallmentParams,
  IRefundInstallmentParams,
  IDeleteInstallmentPaymentsResponse,
  IInstallmentsParams,
  IListAsaasInstallmentsResponse,
  IListAsaasPaymentsResponse,
  IListInstallmentPaymentsParams,
  IListInstallmentsParams,
  IUpdateInstallmentSplitsParams,
  IUpdateInstallmentSplitsResponse,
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

  /** Carnê em PDF. */
  async paymentBook(
    id: string,
    params?: IInstallmentsParams,
  ): Promise<Uint8Array> {
    return this.request(
      'Erro ao gerar o carnê do parcelamento:',
      'GET',
      `/installments/${id}/paymentBook`,
      { query: params, responseType: 'bytes' },
    );
  }

  async delete(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao deletar o parcelamento:',
      'DELETE',
      `/installments/${id}`,
    );
  }

  /** Estorna tudo, ou só `value` quando informado. */
  async refund(
    id: string,
    params?: IRefundInstallmentParams,
  ): Promise<IAsaasPaymentInstallment> {
    return this.request(
      'Erro ao estornar o parcelamento:',
      'POST',
      `/installments/${id}/refund`,
      { body: params },
    );
  }

  async create(
    params: ICreateInstallmentParams,
  ): Promise<IAsaasPaymentInstallment> {
    return this.request(
      'Erro ao criar o parcelamento:',
      'POST',
      '/installments',
      { body: params },
    );
  }

  getPayments(
    id: string,
    params?: IListInstallmentPaymentsParams,
  ): AsaasList<IListAsaasPaymentsResponse> {
    return this.requestList(
      'Erro ao obter as cobranças do parcelamento:',
      `/installments/${id}/payments`,
      params,
    );
  }

  /** Cancela as cobranças pendentes e vencidas. */
  async deletePayments(
    id: string,
  ): Promise<IDeleteInstallmentPaymentsResponse> {
    return this.request(
      'Erro ao cancelar as cobranças do parcelamento:',
      'DELETE',
      `/installments/${id}/payments`,
    );
  }

  async updateSplits(
    id: string,
    params: IUpdateInstallmentSplitsParams,
  ): Promise<IUpdateInstallmentSplitsResponse> {
    return this.request(
      'Erro ao atualizar os splits do parcelamento:',
      'PUT',
      `/installments/${id}/splits`,
      { body: params },
    );
  }
}
