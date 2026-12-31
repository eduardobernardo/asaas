import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import {
  IAsaasDeleteResponse,
  IAsaasPayment,
  IAsaasPaymentReceivedInCash,
  IAsaasPaymentRefund,
} from '../types/AsaasTypes';
import {
  ILeanPaymentResponse,
  IListLeanPaymentsParams,
  IListLeanPaymentsResponse,
  IUpdateLeanPaymentParams,
} from '../types/LeanPaymentTypes';
import { BaseAPI } from './BaseAPI';

/** Cobranças com menos campos na resposta, para respostas mais rápidas. */
export class LeanPaymentsAPI extends BaseAPI {
  async new(params: IAsaasPayment): Promise<ILeanPaymentResponse> {
    return this.request('Erro ao criar a cobrança:', 'POST', '/lean/payments', {
      body: params,
    });
  }

  list(params?: IListLeanPaymentsParams): AsaasList<IListLeanPaymentsResponse> {
    return this.requestList(
      'Erro ao obter a lista de cobranças:',
      '/lean/payments',
      params,
    );
  }

  async getById(id: string): Promise<ILeanPaymentResponse> {
    return this.request(
      'Erro ao obter a cobrança:',
      'GET',
      apiPath`/lean/payments/${id}`,
    );
  }

  async updateById(
    id: string,
    params: IUpdateLeanPaymentParams,
  ): Promise<ILeanPaymentResponse> {
    return this.request(
      'Erro ao atualizar a cobrança:',
      'PUT',
      apiPath`/lean/payments/${id}`,
      { body: params },
    );
  }

  async delete(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao deletar a cobrança:',
      'DELETE',
      apiPath`/lean/payments/${id}`,
    );
  }

  async restore(id: string): Promise<ILeanPaymentResponse> {
    return this.request(
      'Erro ao restaurar a cobrança:',
      'POST',
      apiPath`/lean/payments/${id}/restore`,
    );
  }

  async refund(
    id: string,
    params: IAsaasPaymentRefund,
  ): Promise<ILeanPaymentResponse> {
    return this.request(
      'Erro ao estornar a cobrança:',
      'POST',
      apiPath`/lean/payments/${id}/refund`,
      { body: params },
    );
  }

  async receiveInCash(
    id: string,
    params: IAsaasPaymentReceivedInCash,
  ): Promise<ILeanPaymentResponse> {
    return this.request(
      'Erro ao confirmar recebimento em dinheiro da cobrança:',
      'POST',
      apiPath`/lean/payments/${id}/receiveInCash`,
      { body: params },
    );
  }

  async undoReceivedInCash(id: string): Promise<ILeanPaymentResponse> {
    return this.request(
      'Erro ao desfazer a confirmação de recebimento em dinheiro da cobrança:',
      'POST',
      apiPath`/lean/payments/${id}/undoReceivedInCash`,
    );
  }

  /** Captura uma cobrança criada com `authorizeOnly`. */
  async captureAuthorizedPayment(id: string): Promise<ILeanPaymentResponse> {
    return this.request(
      'Erro ao capturar a cobrança pré-autorizada:',
      'POST',
      apiPath`/lean/payments/${id}/captureAuthorizedPayment`,
    );
  }
}
