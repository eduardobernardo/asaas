import {
  IPreAuthorizationConfig,
  ITokenizeCreditCardParams,
  ITokenizedCreditCardResponse,
} from '../types/CreditCardTypes';
import { BaseAPI } from './BaseAPI';

export class CreditCardsAPI extends BaseAPI {
  async tokenize(
    params: ITokenizeCreditCardParams,
  ): Promise<ITokenizedCreditCardResponse> {
    return this.request(
      'Erro ao tokenizar o cartão de crédito:',
      'POST',
      '/creditCard/tokenizeCreditCard',
      { body: params },
    );
  }

  async preAuthorizationConfig(): Promise<IPreAuthorizationConfig> {
    return this.request(
      'Erro ao obter a configuração de pré-autorização:',
      'GET',
      '/creditCard/preAuthorization/config',
    );
  }

  async updatePreAuthorizationConfig(
    params: IPreAuthorizationConfig,
  ): Promise<IPreAuthorizationConfig> {
    return this.request(
      'Erro ao salvar a configuração de pré-autorização:',
      'POST',
      '/creditCard/preAuthorization/config',
      { body: params },
    );
  }
}
