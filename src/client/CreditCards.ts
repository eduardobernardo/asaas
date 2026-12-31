import {
  IPreAuthorizationConfig,
  ITokenizeCreditCardParams,
  ITokenizedCreditCardResponse,
} from '../types/CreditCardTypes';
import { BaseAPI } from './BaseAPI';

export class CreditCardsAPI extends BaseAPI {
  tokenize(
    params: ITokenizeCreditCardParams,
  ): Promise<ITokenizedCreditCardResponse> {
    return this.request(
      this.apiClient.post('/creditCard/tokenizeCreditCard', params),
      'Erro ao tokenizar o cartão de crédito:',
    );
  }

  preAuthorizationConfig(): Promise<IPreAuthorizationConfig> {
    return this.request(
      this.apiClient.get('/creditCard/preAuthorization/config'),
      'Erro ao obter a configuração de pré-autorização:',
    );
  }

  updatePreAuthorizationConfig(
    params: IPreAuthorizationConfig,
  ): Promise<IPreAuthorizationConfig> {
    return this.request(
      this.apiClient.post('/creditCard/preAuthorization/config', params),
      'Erro ao salvar a configuração de pré-autorização:',
    );
  }
}
