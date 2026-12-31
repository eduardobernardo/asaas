import { apiPath } from '../http/api-path';
import { toFormData } from '../http/form-data';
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
  IListParams,
  IListPaymentRefundsResponse,
  IListPaymentsParams,
  IPaymentBillingInfoResponse,
  IPaymentStatusResponse,
} from '../types/AsaasTypes';
import { IPayWithCreditCardParams } from '../types/CreditCardTypes';
import {
  IListContractualEffectRestrictionsResponse,
  IListPaymentDocumentsResponse,
  IPayWithCardParams,
  IPaymentDocumentResponse,
  IPaymentViewingInfoResponse,
  IRefundBankSlipResponse,
  ISimulatePaymentParams,
  ISimulatePaymentResponse,
  IUpdatePaymentDocumentParams,
  IUploadPaymentDocumentParams,
} from '../types/PaymentTypes';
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
    return this.request(
      'Erro ao obter a cobrança:',
      'GET',
      apiPath`/payments/${id}`,
    );
  }

  async delete(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao deletar a cobrança:',
      'DELETE',
      apiPath`/payments/${id}`,
    );
  }

  async restore(id: string): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao restaurar a cobrança:',
      'POST',
      apiPath`/payments/${id}/restore`,
    );
  }

  async updateById(
    id: string,
    paymentData: IAsaasPayment,
  ): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao atualizar a cobrança:',
      'POST',
      apiPath`/payments/${id}`,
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
      apiPath`/payments/${id}/refund`,
      { body: refundData },
    );
  }

  async getIdentificationField(
    id: string,
  ): Promise<IAsaasPaymentBoletoResponse> {
    return this.request(
      'Erro ao obter a linha digiável do boleto da cobrança:',
      'GET',
      apiPath`/payments/${id}/identificationField`,
    );
  }

  async getPixQrCode(id: string): Promise<IAsaasPaymentPixQrCodeResponse> {
    return this.request(
      'Erro ao obter o QR Code Pix da cobrança:',
      'GET',
      apiPath`/payments/${id}/pixQrCode`,
    );
  }

  async receiveInCash(
    id: string,
    paymentData: IAsaasPaymentReceivedInCash,
  ): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao confirmar recebimento em dinheiro da cobrança:',
      'POST',
      apiPath`/payments/${id}/receiveInCash`,
      { body: paymentData },
    );
  }

  async undoReceivedInCash(id: string): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao desfazer a confirmação de recebimento em dinheiro da cobrança:',
      'POST',
      apiPath`/payments/${id}/undoReceivedInCash`,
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
      apiPath`/payments/${id}/payWithCreditCard`,
      { body: params },
    );
  }

  /** Captura uma cobrança criada com `authorizeOnly`. */
  async captureAuthorizedPayment(id: string): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao capturar a cobrança pré-autorizada:',
      'POST',
      apiPath`/payments/${id}/captureAuthorizedPayment`,
    );
  }

  async status(id: string): Promise<IPaymentStatusResponse> {
    return this.request(
      'Erro ao obter o status da cobrança:',
      'GET',
      apiPath`/payments/${id}/status`,
    );
  }

  async billingInfo(id: string): Promise<IPaymentBillingInfoResponse> {
    return this.request(
      'Erro ao obter as informações de pagamento da cobrança:',
      'GET',
      apiPath`/payments/${id}/billingInfo`,
    );
  }

  /** Paga com cartão de crédito ou voucher, pelos dados do cartão ou token. */
  async payWithCard(
    id: string,
    params: IPayWithCardParams,
  ): Promise<IAsaasPaymentResponse> {
    return this.request(
      'Erro ao pagar a cobrança com cartão:',
      'POST',
      apiPath`/payments/${id}/payWithCard`,
      { body: params },
    );
  }

  /** Calcula taxas e valor líquido por forma de pagamento. */
  async simulate(
    params: ISimulatePaymentParams,
  ): Promise<ISimulatePaymentResponse> {
    return this.request(
      'Erro ao simular a venda:',
      'POST',
      '/payments/simulate',
      { body: params },
    );
  }

  /** Quando o pagador viu a fatura e o boleto. */
  async viewingInfo(id: string): Promise<IPaymentViewingInfoResponse> {
    return this.request(
      'Erro ao obter as visualizações da cobrança:',
      'GET',
      apiPath`/payments/${id}/viewingInfo`,
    );
  }

  listRefunds(
    id: string,
    params?: IListParams,
  ): AsaasList<IListPaymentRefundsResponse> {
    return this.requestList(
      'Erro ao obter os estornos da cobrança:',
      () => apiPath`/payments/${id}/refunds`,
      params,
    );
  }

  /** Retorna o link em que o pagador informa a conta para receber o estorno. */
  async refundBankSlip(id: string): Promise<IRefundBankSlipResponse> {
    return this.request(
      'Erro ao estornar o boleto:',
      'POST',
      apiPath`/payments/${id}/bankSlip/refund`,
    );
  }

  /** Efeitos de contrato que impedem antecipar a cobrança. */
  contractualEffectRestrictions(
    id: string,
    params?: IListParams,
  ): AsaasList<IListContractualEffectRestrictionsResponse> {
    return this.requestList(
      'Erro ao obter os efeitos de contrato da cobrança:',
      () => apiPath`/payments/${id}/contractualEffectRestrictions`,
      params,
    );
  }

  listDocuments(
    id: string,
    params?: IListParams,
  ): AsaasList<IListPaymentDocumentsResponse> {
    return this.requestList(
      'Erro ao obter os documentos da cobrança:',
      () => apiPath`/payments/${id}/documents`,
      params,
    );
  }

  async uploadDocument(
    id: string,
    params: IUploadPaymentDocumentParams,
  ): Promise<IPaymentDocumentResponse> {
    return this.request(
      'Erro ao enviar o documento da cobrança:',
      'POST',
      apiPath`/payments/${id}/documents`,
      { body: toFormData(params) },
    );
  }

  async getDocumentById(
    id: string,
    documentId: string,
  ): Promise<IPaymentDocumentResponse> {
    return this.request(
      'Erro ao obter o documento da cobrança:',
      'GET',
      apiPath`/payments/${id}/documents/${documentId}`,
    );
  }

  async updateDocument(
    id: string,
    documentId: string,
    params: IUpdatePaymentDocumentParams,
  ): Promise<IPaymentDocumentResponse> {
    return this.request(
      'Erro ao atualizar o documento da cobrança:',
      'PUT',
      apiPath`/payments/${id}/documents/${documentId}`,
      { body: params },
    );
  }

  async deleteDocument(
    id: string,
    documentId: string,
  ): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao excluir o documento da cobrança:',
      'DELETE',
      apiPath`/payments/${id}/documents/${documentId}`,
    );
  }
}
