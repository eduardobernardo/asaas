import { AxiosInstance } from 'axios';
import { APIOptions } from '../types/AsaasTypes';
import {
  IBalanceResponse,
  IPaymentStatisticsParams,
  IPaymentStatisticsResponse,
  ISplitStatisticsResponse,
} from '../types/FinanceTypes';
import { BaseAPI } from './BaseAPI';

export class FinanceAPI extends BaseAPI {
  constructor(apiClient: AxiosInstance, options: APIOptions = {}) {
    super(apiClient, options);
  }

  async balance(): Promise<IBalanceResponse> {
    try {
      const response = await this.apiClient.get('/finance/balance');
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao obter o saldo da conta:');
    }
  }

  async paymentStatistics(
    params?: IPaymentStatisticsParams,
  ): Promise<IPaymentStatisticsResponse> {
    try {
      const response = await this.apiClient.get('/finance/payment/statistics', {
        params,
      });
      return response.data;
    } catch (error) {
      return this.handleError(
        error,
        'Erro ao obter as estatísticas de cobranças:',
      );
    }
  }

  async splitStatistics(): Promise<ISplitStatisticsResponse> {
    try {
      const response = await this.apiClient.get('/finance/split/statistics');
      return response.data;
    } catch (error) {
      return this.handleError(error, 'Erro ao obter os valores de split:');
    }
  }
}
