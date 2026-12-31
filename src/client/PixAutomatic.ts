import { AxiosInstance } from 'axios';
import { APIOptions } from '../types/AsaasTypes';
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
  constructor(apiClient: AxiosInstance, options: APIOptions = {}) {
    super(apiClient, options);
  }

  async createAuthorization(
    params: ICreatePixAutomaticAuthorizationParams,
  ): Promise<IPixAutomaticAuthorizationResponse> {
    try {
      const response = await this.apiClient.post(
        '/pix/automatic/authorizations',
        params,
      );
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao criar a autorização do Pix Automático:',
      );
    }
  }

  async listAuthorizations(
    params?: IListPixAutomaticAuthorizationsParams,
  ): Promise<IListPixAutomaticAuthorizationsResponse> {
    try {
      const response = await this.apiClient.get(
        '/pix/automatic/authorizations',
        { params },
      );
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao obter a lista de autorizações do Pix Automático:',
      );
    }
  }

  async getAuthorizationById(
    id: string,
  ): Promise<IPixAutomaticAuthorizationResponse> {
    try {
      const response = await this.apiClient.get(
        `/pix/automatic/authorizations/${id}`,
      );
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao obter a autorização do Pix Automático:',
      );
    }
  }

  async cancelAuthorization(
    id: string,
  ): Promise<IPixAutomaticAuthorizationResponse> {
    try {
      const response = await this.apiClient.delete(
        `/pix/automatic/authorizations/${id}`,
      );
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao cancelar a autorização do Pix Automático:',
      );
    }
  }

  async listPaymentInstructions(
    params?: IListPixAutomaticPaymentInstructionsParams,
  ): Promise<IListPixAutomaticPaymentInstructionsResponse> {
    try {
      const response = await this.apiClient.get(
        '/pix/automatic/paymentInstructions',
        { params },
      );
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao obter a lista de instruções de pagamento do Pix Automático:',
      );
    }
  }

  async getPaymentInstructionById(
    id: string,
  ): Promise<IPixAutomaticPaymentInstructionResponse> {
    try {
      const response = await this.apiClient.get(
        `/pix/automatic/paymentInstructions/${id}`,
      );
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao obter a instrução de pagamento do Pix Automático:',
      );
    }
  }

  /**
   * Agenda uma nova tentativa de cobrança. A autorização precisa permitir
   * retentativas em `retryPolicy`; a API não documenta corpo na resposta.
   */
  async retryPaymentInstruction(
    id: string,
    params: IRetryPixAutomaticPaymentInstructionParams,
  ): Promise<void> {
    try {
      await this.apiClient.post(
        `/pix/automatic/paymentInstructions/${id}/retries`,
        params,
      );
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao criar a retentativa da instrução de pagamento:',
      );
    }
  }
}
