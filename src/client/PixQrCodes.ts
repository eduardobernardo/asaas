import { AxiosInstance } from 'axios';
import {
  APIOptions,
  IAsaasDeleteResponse,
  IPixStaticQrCode,
  IPixStaticQrCodeResponse,
} from '../types/AsaasTypes';
import {
  IDecodePixQrCodeParams,
  IDecodedPixQrCodeResponse,
  IPayPixQrCodeParams,
  IPixTransactionDetails,
} from '../types/PixTypes';
import { BaseAPI } from './BaseAPI';

export class PixQrCodesAPI extends BaseAPI {
  constructor(apiClient: AxiosInstance, options: APIOptions = {}) {
    super(apiClient, options);
  }

  async newStatic(
    params?: IPixStaticQrCode,
  ): Promise<IPixStaticQrCodeResponse> {
    try {
      const response = await this.apiClient.post('/pix/qrCodes/static', params);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao criar QR Code estático:');
    }
  }

  async deleteStatic(id: string): Promise<IAsaasDeleteResponse> {
    try {
      const response = await this.apiClient.delete(`/pix/qrCodes/static/${id}`);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao deletar o QR Code estático:');
    }
  }

  async decode(
    params: IDecodePixQrCodeParams,
  ): Promise<IDecodedPixQrCodeResponse> {
    try {
      const response = await this.apiClient.post('/pix/qrCodes/decode', params);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao decodificar o QR Code:');
    }
  }

  async pay(params: IPayPixQrCodeParams): Promise<IPixTransactionDetails> {
    try {
      const response = await this.apiClient.post('/pix/qrCodes/pay', params);
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao pagar o QR Code:');
    }
  }
}
