import {
  IBalanceResponse,
  IPaymentStatisticsParams,
  IPaymentStatisticsResponse,
  ISplitStatisticsResponse,
} from '../types/FinanceTypes';
import { BaseAPI } from './BaseAPI';

export class FinanceAPI extends BaseAPI {
  async balance(): Promise<IBalanceResponse> {
    return this.request(
      'Erro ao obter o saldo da conta:',
      'GET',
      '/finance/balance',
    );
  }

  async paymentStatistics(
    params?: IPaymentStatisticsParams,
  ): Promise<IPaymentStatisticsResponse> {
    return this.request(
      'Erro ao obter as estatísticas de cobranças:',
      'GET',
      '/finance/payment/statistics',
      { query: params },
    );
  }

  async splitStatistics(): Promise<ISplitStatisticsResponse> {
    return this.request(
      'Erro ao obter os valores de split:',
      'GET',
      '/finance/split/statistics',
    );
  }
}
