import { apiPath } from '../http/api-path';
import {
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
  async newStatic(
    params?: IPixStaticQrCode,
  ): Promise<IPixStaticQrCodeResponse> {
    return this.request(
      'Erro ao criar QR Code estático:',
      'POST',
      '/pix/qrCodes/static',
      { body: params },
    );
  }

  async deleteStatic(id: string): Promise<IAsaasDeleteResponse> {
    return this.request(
      'Erro ao deletar o QR Code estático:',
      'DELETE',
      apiPath`/pix/qrCodes/static/${id}`,
    );
  }

  async decode(
    params: IDecodePixQrCodeParams,
  ): Promise<IDecodedPixQrCodeResponse> {
    return this.request(
      'Erro ao decodificar o QR Code:',
      'POST',
      '/pix/qrCodes/decode',
      { body: params },
    );
  }

  async pay(params: IPayPixQrCodeParams): Promise<IPixTransactionDetails> {
    return this.request(
      'Erro ao pagar o QR Code:',
      'POST',
      '/pix/qrCodes/pay',
      { body: params },
    );
  }
}
