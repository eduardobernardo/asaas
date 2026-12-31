import { AxiosInstance } from 'axios';
import { APIOptions, IAsaasDeleteResponse } from '../types/AsaasTypes';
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
  constructor(apiClient: AxiosInstance, options: APIOptions = {}) {
    super(apiClient, options);
  }

  async create(
    params: ICreatePaymentLinkParams,
  ): Promise<IPaymentLinkResponse> {
    try {
      const response = await this.apiClient.post('/paymentLinks', params);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao criar o link de pagamentos:');
    }
  }

  async list(
    params?: IListPaymentLinksParams,
  ): Promise<IListPaymentLinksResponse> {
    try {
      const response = await this.apiClient.get('/paymentLinks', { params });
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao obter a lista de links de pagamentos:',
      );
    }
  }

  async getById(id: string): Promise<IPaymentLinkResponse> {
    try {
      const response = await this.apiClient.get(`/paymentLinks/${id}`);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao obter o link de pagamentos:');
    }
  }

  async updateById(
    id: string,
    params: IUpdatePaymentLinkParams,
  ): Promise<IPaymentLinkResponse> {
    try {
      const response = await this.apiClient.put(`/paymentLinks/${id}`, params);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao atualizar o link de pagamentos:');
    }
  }

  async delete(id: string): Promise<IAsaasDeleteResponse> {
    try {
      const response = await this.apiClient.delete(`/paymentLinks/${id}`);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao remover o link de pagamentos:');
    }
  }

  async restore(id: string): Promise<IPaymentLinkResponse> {
    try {
      const response = await this.apiClient.post(`/paymentLinks/${id}/restore`);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao restaurar o link de pagamentos:');
    }
  }

  /** Envia uma imagem. Usa o `FormData` global: requer Node.js 18 ou superior. */
  async addImage(
    id: string,
    params: IAddPaymentLinkImageParams,
  ): Promise<IPaymentLinkImageResponse> {
    try {
      const form = new FormData();
      form.append(
        'image',
        new Blob([params.image], { type: params.contentType }),
        params.fileName,
      );
      if (params.main !== undefined) form.append('main', String(params.main));
      const response = await this.apiClient.post(
        `/paymentLinks/${id}/images`,
        form,
      );
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao adicionar a imagem ao link de pagamentos:',
      );
    }
  }

  async listImages(id: string): Promise<IListPaymentLinkImagesResponse> {
    try {
      const response = await this.apiClient.get(`/paymentLinks/${id}/images`);
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao obter as imagens do link de pagamentos:',
      );
    }
  }

  async getImageById(
    id: string,
    imageId: string,
  ): Promise<IPaymentLinkImageResponse> {
    try {
      const response = await this.apiClient.get(
        `/paymentLinks/${id}/images/${imageId}`,
      );
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao obter a imagem do link de pagamentos:',
      );
    }
  }

  async deleteImage(
    id: string,
    imageId: string,
  ): Promise<IAsaasDeleteResponse> {
    try {
      const response = await this.apiClient.delete(
        `/paymentLinks/${id}/images/${imageId}`,
      );
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao remover a imagem do link de pagamentos:',
      );
    }
  }

  async setMainImage(
    id: string,
    imageId: string,
  ): Promise<IPaymentLinkImageResponse> {
    try {
      const response = await this.apiClient.put(
        `/paymentLinks/${id}/images/${imageId}/setAsMain`,
      );
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao definir a imagem principal do link de pagamentos:',
      );
    }
  }
}
