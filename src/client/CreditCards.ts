import { AxiosInstance } from 'axios';
import { APIOptions } from '../types/AsaasTypes';
import {
  IPreAuthorizationConfig,
  ITokenizeCreditCardParams,
  ITokenizedCreditCardResponse,
} from '../types/CreditCardTypes';
import { BaseAPI } from './BaseAPI';

export class CreditCardsAPI extends BaseAPI {
  constructor(apiClient: AxiosInstance, options: APIOptions = {}) {
    super(apiClient, options);
  }

  async tokenize(
    params: ITokenizeCreditCardParams,
  ): Promise<ITokenizedCreditCardResponse> {
    try {
      const response = await this.apiClient.post(
        '/creditCard/tokenizeCreditCard',
        params,
      );
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao tokenizar o cartão de crédito:');
    }
  }

  async preAuthorizationConfig(): Promise<IPreAuthorizationConfig> {
    try {
      const response = await this.apiClient.get(
        '/creditCard/preAuthorization/config',
      );
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao obter a configuração de pré-autorização:',
      );
    }
  }

  async updatePreAuthorizationConfig(
    params: IPreAuthorizationConfig,
  ): Promise<IPreAuthorizationConfig> {
    try {
      const response = await this.apiClient.post(
        '/creditCard/preAuthorization/config',
        params,
      );
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao salvar a configuração de pré-autorização:',
      );
    }
  }
}
