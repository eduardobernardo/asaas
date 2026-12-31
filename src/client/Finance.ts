import {
  IBalanceResponse,
  IPaymentStatisticsParams,
  IPaymentStatisticsResponse,
  ISplitStatisticsResponse,
} from '../types/FinanceTypes';
import { BaseAPI } from './BaseAPI';

export class FinanceAPI extends BaseAPI {
  balance(): Promise<IBalanceResponse> {
    return this.request(
      this.apiClient.get('/finance/balance'),
      'Erro ao obter o saldo da conta:',
    );
  }

  paymentStatistics(
    params?: IPaymentStatisticsParams,
  ): Promise<IPaymentStatisticsResponse> {
    return this.request(
      this.apiClient.get('/finance/payment/statistics', { params }),
      'Erro ao obter as estatísticas de cobranças:',
    );
  }

  splitStatistics(): Promise<ISplitStatisticsResponse> {
    return this.request(
      this.apiClient.get('/finance/split/statistics'),
      'Erro ao obter os valores de split:',
    );
  }
}
