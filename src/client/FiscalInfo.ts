import { toFormData } from '../http/form-data';
import { AsaasList } from '../http/paginate';
import {
  IFiscalInfoMunicipalOptionsResponse,
  IFiscalInfoPreferencesResponse,
  IFiscalInfoResponse,
  IListFederalServiceCodesParams,
  IListFederalServiceCodesResponse,
  IListFiscalServicesParams,
  IListFiscalServicesResponse,
  IListNbsCodesParams,
  IListNbsCodesResponse,
  IListOperationIndicatorCodesParams,
  IListOperationIndicatorCodesResponse,
  IListTaxClassificationCodesParams,
  IListTaxClassificationCodesResponse,
  IListTaxSituationCodesParams,
  IListTaxSituationCodesResponse,
  ISaveFiscalInfoParams,
  IUpdateFiscalInfoPreferencesParams,
  IUpdateNationalPortalParams,
  IUpdateNationalPortalResponse,
} from '../types/FiscalInfoTypes';
import { BaseAPI } from './BaseAPI';

export class FiscalInfoAPI extends BaseAPI {
  async get(): Promise<IFiscalInfoResponse> {
    return this.request(
      'Erro ao obter as informações fiscais:',
      'GET',
      '/fiscalInfo/',
    );
  }

  /** Cria ou atualiza as informações fiscais. */
  async save(params: ISaveFiscalInfoParams): Promise<IFiscalInfoResponse> {
    return this.request(
      'Erro ao salvar as informações fiscais:',
      'POST',
      '/fiscalInfo/',
      { body: toFormData(params) },
    );
  }

  async municipalOptions(): Promise<IFiscalInfoMunicipalOptionsResponse> {
    return this.request(
      'Erro ao obter as configurações municipais:',
      'GET',
      '/fiscalInfo/municipalOptions',
    );
  }

  /** Liga ou desliga a emissão pelo Portal Nacional. */
  async updateNationalPortal(
    params: IUpdateNationalPortalParams,
  ): Promise<IUpdateNationalPortalResponse> {
    return this.request(
      'Erro ao configurar o portal emissor de notas fiscais:',
      'POST',
      '/fiscalInfo/nationalPortal',
      { body: params },
    );
  }

  async preferences(): Promise<IFiscalInfoPreferencesResponse> {
    return this.request(
      'Erro ao obter as preferências fiscais:',
      'GET',
      '/fiscalInfo/preferences',
    );
  }

  async updatePreferences(
    params: IUpdateFiscalInfoPreferencesParams,
  ): Promise<IFiscalInfoPreferencesResponse> {
    return this.request(
      'Erro ao atualizar as preferências fiscais:',
      'POST',
      '/fiscalInfo/preferences',
      { body: params },
    );
  }

  listServices(
    params?: IListFiscalServicesParams,
  ): AsaasList<IListFiscalServicesResponse> {
    return this.requestList(
      'Erro ao obter a lista de serviços municipais:',
      '/fiscalInfo/services',
      params,
    );
  }

  listFederalServiceCodes(
    params?: IListFederalServiceCodesParams,
  ): AsaasList<IListFederalServiceCodesResponse> {
    return this.requestList(
      'Erro ao obter os códigos de serviços federais:',
      '/fiscalInfo/federalServiceCodes',
      params,
    );
  }

  listNbsCodes(params?: IListNbsCodesParams): AsaasList<IListNbsCodesResponse> {
    return this.requestList(
      'Erro ao obter os códigos NBS:',
      '/fiscalInfo/nbsCodes',
      params,
    );
  }

  listOperationIndicatorCodes(
    params?: IListOperationIndicatorCodesParams,
  ): AsaasList<IListOperationIndicatorCodesResponse> {
    return this.requestList(
      'Erro ao obter os códigos de indicadores de operações:',
      '/fiscalInfo/operationIndicatorCodes',
      params,
    );
  }

  listTaxClassificationCodes(
    params?: IListTaxClassificationCodesParams,
  ): AsaasList<IListTaxClassificationCodesResponse> {
    return this.requestList(
      'Erro ao obter os códigos de classificações tributárias:',
      '/fiscalInfo/taxClassificationCodes',
      params,
    );
  }

  listTaxSituationCodes(
    params?: IListTaxSituationCodesParams,
  ): AsaasList<IListTaxSituationCodesResponse> {
    return this.requestList(
      'Erro ao obter os códigos de situações tributárias:',
      '/fiscalInfo/taxSituationCodes',
      params,
    );
  }
}
