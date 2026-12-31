import { AsaasList } from '../http/paginate';
import {
  ICreatePixAutomaticAuthorizationParams,
  IListPixAutomaticAuthorizationsParams,
  IListPixAutomaticAuthorizationsResponse,
  IListPixAutomaticPaymentInstructionsParams,
  IListPixAutomaticPaymentInstructionsResponse,
  IPixAutomaticAuthorizationResponse,
  IPixAutomaticPaymentInstructionResponse,
  IRetryPixAutomaticPaymentInstructionParams,
} from '../types/PixTypes';
import { BaseAPI } from './BaseAPI';

export class PixAutomaticAPI extends BaseAPI {
  async createAuthorization(
    params: ICreatePixAutomaticAuthorizationParams,
  ): Promise<IPixAutomaticAuthorizationResponse> {
    return this.request(
      'Erro ao criar a autorização do Pix Automático:',
      'POST',
      '/pix/automatic/authorizations',
      { body: params },
    );
  }

  listAuthorizations(
    params?: IListPixAutomaticAuthorizationsParams,
  ): AsaasList<IListPixAutomaticAuthorizationsResponse> {
    return this.requestList(
      'Erro ao obter a lista de autorizações do Pix Automático:',
      '/pix/automatic/authorizations',
      params,
    );
  }

  async getAuthorizationById(
    id: string,
  ): Promise<IPixAutomaticAuthorizationResponse> {
    return this.request(
      'Erro ao obter a autorização do Pix Automático:',
      'GET',
      `/pix/automatic/authorizations/${id}`,
    );
  }

  async cancelAuthorization(
    id: string,
  ): Promise<IPixAutomaticAuthorizationResponse> {
    return this.request(
      'Erro ao cancelar a autorização do Pix Automático:',
      'DELETE',
      `/pix/automatic/authorizations/${id}`,
    );
  }

  listPaymentInstructions(
    params?: IListPixAutomaticPaymentInstructionsParams,
  ): AsaasList<IListPixAutomaticPaymentInstructionsResponse> {
    return this.requestList(
      'Erro ao obter a lista de instruções de pagamento do Pix Automático:',
      '/pix/automatic/paymentInstructions',
      params,
    );
  }

  async getPaymentInstructionById(
    id: string,
  ): Promise<IPixAutomaticPaymentInstructionResponse> {
    return this.request(
      'Erro ao obter a instrução de pagamento do Pix Automático:',
      'GET',
      `/pix/automatic/paymentInstructions/${id}`,
    );
  }

  /**
   * Agenda uma nova tentativa de cobrança. A autorização precisa permitir
   * retentativas em `retryPolicy`; a API não documenta corpo na resposta.
   */
  async retryPaymentInstruction(
    id: string,
    params: IRetryPixAutomaticPaymentInstructionParams,
  ): Promise<void> {
    return this.request(
      'Erro ao criar a retentativa da instrução de pagamento:',
      'POST',
      `/pix/automatic/paymentInstructions/${id}/retries`,
      { body: params, responseType: 'none' },
    );
  }
}
