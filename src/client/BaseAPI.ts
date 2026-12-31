import { AxiosInstance } from 'axios';
import { APIOptions } from '../types/AsaasTypes';
import { describeError } from '../utils/describe-error';

export class BaseAPI {
  protected printError: boolean;

  constructor(protected apiClient: AxiosInstance, options: APIOptions = {}) {
    this.printError =
      options.printError !== undefined ? options.printError : true;
  }

  protected request<T>(
    call: Promise<{ data: T }>,
    errorMessage: string,
  ): Promise<T> {
    return call.then(
      (response) => response.data,
      (error) => this.handleError(error, errorMessage),
    );
  }

  protected handleError(error: Error | unknown, errorMessage: string): never {
    if (this.printError) {
      // Nunca logar o erro bruto: o AxiosError carrega a API key e o corpo da
      // requisição (incluindo dados de cartão).
      console.error(errorMessage, describeError(error));
    }
    throw error;
  }
}
