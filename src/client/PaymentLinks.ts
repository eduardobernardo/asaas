import { IAsaasDeleteResponse } from '../types/AsaasTypes';
import {
  IAddPaymentLinkImageParams,
  ICreatePaymentLinkParams,
  IListPaymentLinkImagesResponse,
  IListPaymentLinksParams,
  IListPaymentLinksResponse,
  IPaymentLinkImageResponse,
  IPaymentLinkResponse,
  IUpdatePaymentLinkParams,
} from '../types/PaymentLinkTypes';
import { BaseAPI } from './BaseAPI';

export class PaymentLinksAPI extends BaseAPI {
  create(params: ICreatePaymentLinkParams): Promise<IPaymentLinkResponse> {
    return this.request(
      this.apiClient.post('/paymentLinks', params),
      'Erro ao criar o link de pagamentos:',
    );
  }

  list(params?: IListPaymentLinksParams): Promise<IListPaymentLinksResponse> {
    return this.request(
      this.apiClient.get('/paymentLinks', { params }),
      'Erro ao obter a lista de links de pagamentos:',
    );
  }

  getById(id: string): Promise<IPaymentLinkResponse> {
    return this.request(
      this.apiClient.get(`/paymentLinks/${id}`),
      'Erro ao obter o link de pagamentos:',
    );
  }

  updateById(
    id: string,
    params: IUpdatePaymentLinkParams,
  ): Promise<IPaymentLinkResponse> {
    return this.request(
      this.apiClient.put(`/paymentLinks/${id}`, params),
      'Erro ao atualizar o link de pagamentos:',
    );
  }

  delete(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      this.apiClient.delete(`/paymentLinks/${id}`),
      'Erro ao remover o link de pagamentos:',
    );
  }

  restore(id: string): Promise<IPaymentLinkResponse> {
    return this.request(
      this.apiClient.post(`/paymentLinks/${id}/restore`),
      'Erro ao restaurar o link de pagamentos:',
    );
  }

  /** Envia uma imagem. Usa o `FormData` global: requer Node.js 18 ou superior. */
  async addImage(
    id: string,
    params: IAddPaymentLinkImageParams,
  ): Promise<IPaymentLinkImageResponse> {
    const form = new FormData();
    form.append(
      'image',
      new Blob([params.image], { type: params.contentType }),
      params.fileName,
    );
    if (params.main !== undefined) form.append('main', String(params.main));
    return this.request(
      this.apiClient.post(`/paymentLinks/${id}/images`, form),
      'Erro ao adicionar a imagem ao link de pagamentos:',
    );
  }

  listImages(id: string): Promise<IListPaymentLinkImagesResponse> {
    return this.request(
      this.apiClient.get(`/paymentLinks/${id}/images`),
      'Erro ao obter as imagens do link de pagamentos:',
    );
  }

  getImageById(
    id: string,
    imageId: string,
  ): Promise<IPaymentLinkImageResponse> {
    return this.request(
      this.apiClient.get(`/paymentLinks/${id}/images/${imageId}`),
      'Erro ao obter a imagem do link de pagamentos:',
    );
  }

  deleteImage(id: string, imageId: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      this.apiClient.delete(`/paymentLinks/${id}/images/${imageId}`),
      'Erro ao remover a imagem do link de pagamentos:',
    );
  }

  setMainImage(
    id: string,
    imageId: string,
  ): Promise<IPaymentLinkImageResponse> {
    return this.request(
      this.apiClient.put(`/paymentLinks/${id}/images/${imageId}/setAsMain`),
      'Erro ao definir a imagem principal do link de pagamentos:',
    );
  }
}
