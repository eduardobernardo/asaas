import { apiPath } from '../http/api-path';
import {
  IAccountOpeningPermissionResponse,
  IAccountStatus,
  IUpdateSandboxAccountOpeningPermissionParams,
} from '../types/AccountTypes';
import { IAsaasPaymentResponse } from '../types/AsaasTypes';
import { IChargebackResponse } from '../types/ChargebackTypes';
import { BaseAPI } from './BaseAPI';

/** Ações que só existem no ambiente de testes (`sandbox: true`). */
export class SandboxAPI extends BaseAPI {
  async approveAccount(): Promise<IAccountStatus> {
    return this.request(
      'Erro ao aprovar a conta:',
      'POST',
      '/sandbox/myAccount/approve',
    );
  }

  async updateAccountOpeningPermission(
    params: IUpdateSandboxAccountOpeningPermissionParams,
  ): Promise<IAccountOpeningPermissionResponse> {
    return this.request(
      'Erro ao atualizar a situação da consulta ao BC Protege+:',
      'POST',
      '/sandbox/myAccount/accountOpeningPermission/updateStatus',
      { body: params },
    );
  }

  async confirmPayment(paymentId: string): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao confirmar o pagamento:',
      'POST',
      apiPath`/sandbox/payment/${paymentId}/confirm`,
    );
  }

  async forceOverdue(paymentId: string): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao forçar o vencimento da cobrança:',
      'POST',
      apiPath`/sandbox/payment/${paymentId}/overdue`,
    );
  }

  async confirmRefund(paymentId: string): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao confirmar o estorno da cobrança:',
      'POST',
      apiPath`/sandbox/payment/${paymentId}/refund/confirm`,
    );
  }

  async failRefund(paymentId: string): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao falhar o estorno da cobrança:',
      'POST',
      apiPath`/sandbox/payment/${paymentId}/refund/fail`,
    );
  }

  async startChargeback(paymentId: string): Promise<IChargebackResponse> {
    return this.request(
      'Erro ao iniciar o chargeback:',
      'POST',
      apiPath`/sandbox/payment/${paymentId}/chargeback`,
    );
  }

  async disputeChargeback(paymentId: string): Promise<IChargebackResponse> {
    return this.request(
      'Erro ao contestar o chargeback:',
      'POST',
      apiPath`/sandbox/payment/${paymentId}/chargeback/dispute`,
    );
  }

  async winChargebackDispute(paymentId: string): Promise<IChargebackResponse> {
    return this.request(
      'Erro ao vencer a contestação do chargeback:',
      'POST',
      apiPath`/sandbox/payment/${paymentId}/chargeback/dispute/win`,
    );
  }

  async loseChargebackDispute(paymentId: string): Promise<IChargebackResponse> {
    return this.request(
      'Erro ao perder a contestação do chargeback:',
      'POST',
      apiPath`/sandbox/payment/${paymentId}/chargeback/dispute/lose`,
    );
  }
}
