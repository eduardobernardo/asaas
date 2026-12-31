import { apiPath } from '../http/api-path';
import { toFormData } from '../http/form-data';
import { AsaasList } from '../http/paginate';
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
  async create(
    params: ICreatePaymentLinkParams,
  ): Promise<IPaymentLinkResponse> {
    return this.request(
      'Erro ao criar o link de pagamentos:',
      'POST',
      '/paymentLinks',
      { body: params },
    );
  }

  list(params?: IListPaymentLinksParams): AsaasList<IListPaymentLinksResponse> {
    return this.requestList(
      'Erro ao obter a lista de links de pagamentos:',
      '/paymentLinks',
      params,
    );
  }

  async getById(id: string): Promise<IPaymentLinkResponse> {
    return this.request(
      'Erro ao obter o link de pagamentos:',
      'GET',
      apiPath`/paymentLinks/${id}`,
    );
  }

  async updateById(
    id: string,
    params: IUpdatePaymentLinkParams,
  ): Promise<IPaymentLinkResponse> {
    return this.request(
      'Erro ao atualizar o link de pagamentos:',
      'PUT',
      apiPath`/paymentLinks/${id}`,
      { body: params },
    );
  }

  async delete(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao remover o link de pagamentos:',
      'DELETE',
      apiPath`/paymentLinks/${id}`,
    );
  }

  async restore(id: string): Promise<IPaymentLinkResponse> {
    return this.request(
      'Erro ao restaurar o link de pagamentos:',
      'POST',
      apiPath`/paymentLinks/${id}/restore`,
    );
  }

  async addImage(
    id: string,
    { image, fileName, contentType, main }: IAddPaymentLinkImageParams,
  ): Promise<IPaymentLinkImageResponse> {
    return this.request(
      'Erro ao adicionar a imagem ao link de pagamentos:',
      'POST',
      apiPath`/paymentLinks/${id}/images`,
      {
        body: toFormData({
          image: { content: image, fileName, contentType },
          main,
        }),
      },
    );
  }

  listImages(id: string): AsaasList<IListPaymentLinkImagesResponse> {
    return this.requestList(
      'Erro ao obter as imagens do link de pagamentos:',
      () => apiPath`/paymentLinks/${id}/images`,
    );
  }

  async getImageById(
    id: string,
    imageId: string,
  ): Promise<IPaymentLinkImageResponse> {
    return this.request(
      'Erro ao obter a imagem do link de pagamentos:',
      'GET',
      apiPath`/paymentLinks/${id}/images/${imageId}`,
    );
  }

  async deleteImage(
    id: string,
    imageId: string,
  ): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao remover a imagem do link de pagamentos:',
      'DELETE',
      apiPath`/paymentLinks/${id}/images/${imageId}`,
    );
  }

  async setMainImage(
    id: string,
    imageId: string,
  ): Promise<IPaymentLinkImageResponse> {
    return this.request(
      'Erro ao definir a imagem principal do link de pagamentos:',
      'PUT',
      apiPath`/paymentLinks/${id}/images/${imageId}/setAsMain`,
    );
  }
}
