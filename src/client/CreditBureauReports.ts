import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import {
  ICreateCreditBureauReportParams,
  ICreditBureauReportResponse,
  IListCreditBureauReportsParams,
  IListCreditBureauReportsResponse,
} from '../types/CreditBureauReportTypes';
import { BaseAPI } from './BaseAPI';

export class CreditBureauReportsAPI extends BaseAPI {
  /** Informe `customer` ou `cpfCnpj`. A consulta é cobrada. */
  async create(
    params: ICreateCreditBureauReportParams,
  ): Promise<ICreditBureauReportResponse> {
    return this.request(
      'Erro ao realizar a consulta Serasa:',
      'POST',
      '/creditBureauReport',
      { body: params },
    );
  }

  list(
    params?: IListCreditBureauReportsParams,
  ): AsaasList<IListCreditBureauReportsResponse> {
    return this.requestList(
      'Erro ao obter a lista de consultas Serasa:',
      '/creditBureauReport',
      params,
    );
  }

  async getById(id: string): Promise<ICreditBureauReportResponse> {
    return this.request(
      'Erro ao obter a consulta Serasa:',
      'GET',
      apiPath`/creditBureauReport/${id}`,
    );
  }
}
