import { apiPath } from '../http/api-path';
import { toFormData } from '../http/form-data';
import { AsaasList } from '../http/paginate';
import {
  IAnticipationConfig,
  IAnticipationLimitsResponse,
  IAnticipationResponse,
  ICreateAnticipationParams,
  IListAnticipationsParams,
  IListAnticipationsResponse,
  ISimulateAnticipationParams,
  ISimulateAnticipationResponse,
} from '../types/AnticipationTypes';
import { BaseAPI } from './BaseAPI';

export class AnticipationsAPI extends BaseAPI {
  /**
   * Informe `payment` ou `installment`. Envie `documents` quando a simulação
   * retornar `isDocumentationRequired`.
   */
  async create(
    params: ICreateAnticipationParams,
  ): Promise<IAnticipationResponse> {
    return this.request(
      'Erro ao solicitar a antecipação:',
      'POST',
      '/anticipations',
      { body: toFormData(params) },
    );
  }

  list(
    params?: IListAnticipationsParams,
  ): AsaasList<IListAnticipationsResponse> {
    return this.requestList(
      'Erro ao obter a lista de antecipações:',
      '/anticipations',
      params,
    );
  }

  async getById(id: string): Promise<IAnticipationResponse> {
    return this.request(
      'Erro ao obter a antecipação:',
      'GET',
      apiPath`/anticipations/${id}`,
    );
  }

  async cancel(id: string): Promise<IAnticipationResponse> {
    return this.request(
      'Erro ao cancelar a antecipação:',
      'POST',
      apiPath`/anticipations/${id}/cancel`,
    );
  }

  async simulate(
    params: ISimulateAnticipationParams,
  ): Promise<ISimulateAnticipationResponse> {
    return this.request(
      'Erro ao simular a antecipação:',
      'POST',
      '/anticipations/simulate',
      { body: params },
    );
  }

  async limits(): Promise<IAnticipationLimitsResponse> {
    return this.request(
      'Erro ao obter os limites de antecipações:',
      'GET',
      '/anticipations/limits',
    );
  }

  async config(): Promise<IAnticipationConfig> {
    return this.request(
      'Erro ao obter a configuração da antecipação automática:',
      'GET',
      '/anticipations/configurations',
    );
  }

  async updateConfig(
    params: IAnticipationConfig,
  ): Promise<IAnticipationConfig> {
    return this.request(
      'Erro ao atualizar a configuração da antecipação automática:',
      'PUT',
      '/anticipations/configurations',
      { body: params },
    );
  }
}
