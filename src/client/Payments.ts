import { AsaasList } from '../http/paginate';
import {
  IAsaasDeleteResponse,
  IAsaasPayment,
  IAsaasPaymentBoletoResponse,
  IAsaasPaymentLimitResponse,
  IAsaasPaymentPixQrCodeResponse,
  IAsaasPaymentReceivedInCash,
  IAsaasPaymentRefund,
  IAsaasPaymentResponse,
  IListAsaasPaymentsResponse,
  IListPaymentsParams,
  IPaymentBillingInfoResponse,
  IPaymentStatusResponse,
} from '../types/AsaasTypes';
import { IPayWithCreditCardParams } from '../types/CreditCardTypes';
import { BaseAPI } from './BaseAPI';

export class PaymentsAPI extends BaseAPI {
  async new(paymentData: IAsaasPayment): Promise<IAsaasPaymentResponse> {
    return this.request('Erro ao criar a cobrança:', 'POST', '/payments', {
      body: paymentData,
    });
  }

  list(params?: IListPaymentsParams): AsaasList<IListAsaasPaymentsResponse> {
    return this.requestList(
      'Erro ao obter a lista de cobranças:',
      '/payments',
      params,
    );
  }

  async getById(id: string): Promise<IAsaasPaymentResponse> {
    return this.request('Erro ao obter a cobrança:', 'GET', `/payments/${id}`);
  }

  async delete(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao deletar a cobrança:',
      'DELETE',
      `/payments/${id}`,
    );
  }

  async restore(id: string): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao restaurar a cobrança:',
      'POST',
      `/payments/${id}/restore`,
    );
  }

  async updateById(
    id: string,
    paymentData: IAsaasPayment,
  ): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao atualizar a cobrança:',
      'POST',
      `/payments/${id}`,
      { body: paymentData },
    );
  }

  async refund(
    id: string,
    refundData: IAsaasPaymentRefund,
  ): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao estornar a cobrança:',
      'POST',
      `/payments/${id}/refund`,
      { body: refundData },
    );
  }

  async getIdentificationField(
    id: string,
  ): Promise<IAsaasPaymentBoletoResponse> {
    return this.request(
      'Erro ao obter a linha digiável do boleto da cobrança:',
      'GET',
      `/payments/${id}/identificationField`,
    );
  }

  async getPixQrCode(id: string): Promise<IAsaasPaymentPixQrCodeResponse> {
    return this.request(
      'Erro ao obter o QR Code Pix da cobrança:',
      'GET',
      `/payments/${id}/pixQrCode`,
    );
  }

  async receiveInCash(
    id: string,
    paymentData: IAsaasPaymentReceivedInCash,
  ): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao confirmar recebimento em dinheiro da cobrança:',
      'POST',
      `/payments/${id}/receiveInCash`,
      { body: paymentData },
    );
  }

  async undoReceivedInCash(id: string): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao desfazer a confirmação de recebimento em dinheiro da cobrança:',
      'POST',
      `/payments/${id}/undoReceivedInCash`,
    );
  }

  async limits(): Promise<IAsaasPaymentLimitResponse> {
    return this.request(
      'Erro ao obter os limites diários de cobrança:',
      'GET',
      `/payments/limits`,
    );
  }

  async payWithCreditCard(
    id: string,
    params: IPayWithCreditCardParams,
  ): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao pagar a cobrança com cartão de crédito:',
      'POST',
      `/payments/${id}/payWithCreditCard`,
      { body: params },
    );
  }

  /** Captura uma cobrança criada com `authorizeOnly`. */
  async captureAuthorizedPayment(id: string): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao capturar a cobrança pré-autorizada:',
      'POST',
      `/payments/${id}/captureAuthorizedPayment`,
    );
  }

  async status(id: string): Promise<IPaymentStatusResponse> {
    return this.request(
      'Erro ao obter o status da cobrança:',
      'GET',
      `/payments/${id}/status`,
    );
  }

  async billingInfo(id: string): Promise<IPaymentBillingInfoResponse> {
    return this.request(
      'Erro ao obter as informações de pagamento da cobrança:',
      'GET',
      `/payments/${id}/billingInfo`,
    );
  }
}
