import { apiPath } from '../http/api-path';
import { AsaasList } from '../http/paginate';
import {
  ICancelInvoiceParams,
  ICreateInvoiceParams,
  IInvoiceResponse,
  IListInvoicesParams,
  IListInvoicesResponse,
  IUpdateInvoiceParams,
} from '../types/InvoiceTypes';
import { BaseAPI } from './BaseAPI';

export class InvoicesAPI extends BaseAPI {
  async create(params?: ICreateInvoiceParams): Promise<IInvoiceResponse> {
    return this.request(
      'Erro ao agendar uma nota fiscal:',
      'POST',
      '/invoices',
      { body: params },
    );
  }

  list(params?: IListInvoicesParams): AsaasList<IListInvoicesResponse> {
    return this.requestList(
      'Erro ao obter a lista de notas fiscal:',
      '/invoices',
      params,
    );
  }

  async getById(id: string): Promise<IInvoiceResponse> {
    return this.request(
      'Erro ao obter a nota fiscal:',
      'GET',
      apiPath`/invoices/${id}`,
    );
  }

  async updateById(
    id: string,
    params?: IUpdateInvoiceParams,
  ): Promise<IInvoiceResponse> {
    return this.request(
      'Erro ao atualizar a nota fiscal:',
      'POST',
      apiPath`/invoices/${id}`,
      { body: params },
    );
  }

  async authorize(id: string): Promise<IInvoiceResponse> {
    return this.request(
      'Erro ao emitir nota fiscal:',
      'POST',
      apiPath`/invoices/${id}/authorize`,
    );
  }

  async cancel(
    id: string,
    params?: ICancelInvoiceParams,
  ): Promise<IInvoiceResponse> {
    return this.request(
      'Erro ao cancelar nota fiscal:',
      'POST',
      apiPath`/invoices/${id}/cancel`,
      { body: params },
    );
  }
}
