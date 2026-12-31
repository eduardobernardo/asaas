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

  deleteStatic(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      this.apiClient.delete(`/pix/qrCodes/static/${id}`),
      'Erro ao deletar o QR Code estático:',
    );
  }

  decode(params: IDecodePixQrCodeParams): Promise<IDecodedPixQrCodeResponse> {
    return this.request(
      this.apiClient.post('/pix/qrCodes/decode', params),
      'Erro ao decodificar o QR Code:',
    );
  }

  pay(params: IPayPixQrCodeParams): Promise<IPixTransactionDetails> {
    return this.request(
      this.apiClient.post('/pix/qrCodes/pay', params),
      'Erro ao pagar o QR Code:',
    );
  }
}
