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
  createAuthorization(
    params: ICreatePixAutomaticAuthorizationParams,
  ): Promise<IPixAutomaticAuthorizationResponse> {
    return this.request(
      this.apiClient.post('/pix/automatic/authorizations', params),
      'Erro ao criar a autorização do Pix Automático:',
    );
  }

  listAuthorizations(
    params?: IListPixAutomaticAuthorizationsParams,
  ): Promise<IListPixAutomaticAuthorizationsResponse> {
    return this.request(
      this.apiClient.get('/pix/automatic/authorizations', { params }),
      'Erro ao obter a lista de autorizações do Pix Automático:',
    );
  }

  getAuthorizationById(
    id: string,
  ): Promise<IPixAutomaticAuthorizationResponse> {
    return this.request(
      this.apiClient.get(`/pix/automatic/authorizations/${id}`),
      'Erro ao obter a autorização do Pix Automático:',
    );
  }

  cancelAuthorization(id: string): Promise<IPixAutomaticAuthorizationResponse> {
    return this.request(
      this.apiClient.delete(`/pix/automatic/authorizations/${id}`),
      'Erro ao cancelar a autorização do Pix Automático:',
    );
  }

  listPaymentInstructions(
    params?: IListPixAutomaticPaymentInstructionsParams,
  ): Promise<IListPixAutomaticPaymentInstructionsResponse> {
    return this.request(
      this.apiClient.get('/pix/automatic/paymentInstructions', { params }),
      'Erro ao obter a lista de instruções de pagamento do Pix Automático:',
    );
  }

  getPaymentInstructionById(
    id: string,
  ): Promise<IPixAutomaticPaymentInstructionResponse> {
    return this.request(
      this.apiClient.get(`/pix/automatic/paymentInstructions/${id}`),
      'Erro ao obter a instrução de pagamento do Pix Automático:',
    );
  }

  /**
   * Agenda uma nova tentativa de cobrança. A autorização precisa permitir
   * retentativas em `retryPolicy`.
   */
  retryPaymentInstruction(
    id: string,
    params: IRetryPixAutomaticPaymentInstructionParams,
  ): Promise<IPixAutomaticPaymentInstructionResponse> {
    return this.request(
      this.apiClient.post(
        `/pix/automatic/paymentInstructions/${id}/retries`,
        params,
      ),
      'Erro ao criar a retentativa da instrução de pagamento:',
    );
  }
}
