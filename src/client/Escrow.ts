import { apiPath } from '../http/api-path';
import { IEscrowConfig, IPaymentEscrowResponse } from '../types/AccountTypes';
import { IAsaasPaymentResponse } from '../types/AsaasTypes';
import { BaseAPI } from './BaseAPI';

export class EscrowAPI extends BaseAPI {
  /** Configuração usada pelas subcontas que não têm uma própria. */
  async defaultConfig(): Promise<IEscrowConfig> {
    return this.request(
      'Erro ao obter a configuração padrão da Conta Escrow:',
      'GET',
      '/accounts/escrow',
    );
  }

  async updateDefaultConfig(params: IEscrowConfig): Promise<IEscrowConfig> {
    return this.request(
      'Erro ao salvar a configuração padrão da Conta Escrow:',
      'POST',
      '/accounts/escrow',
      { body: params },
    );
  }

  async accountConfig(accountId: string): Promise<IEscrowConfig> {
    return this.request(
      'Erro ao obter a configuração da Conta Escrow da subconta:',
      'GET',
      apiPath`/accounts/${accountId}/escrow`,
    );
  }

  async updateAccountConfig(
    accountId: string,
    params: IEscrowConfig,
  ): Promise<IEscrowConfig> {
    return this.request(
      'Erro ao salvar a configuração da Conta Escrow da subconta:',
      'POST',
      apiPath`/accounts/${accountId}/escrow`,
      { body: params },
    );
  }

  async getByPaymentId(paymentId: string): Promise<IPaymentEscrowResponse> {
    return this.request(
      'Erro ao obter a garantia da cobrança na Conta Escrow:',
      'GET',
      apiPath`/payments/${paymentId}/escrow`,
    );
  }

  async finish(id: string): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao encerrar a garantia da cobrança na Conta Escrow:',
      'POST',
      apiPath`/escrow/${id}/finish`,
    );
  }
}
