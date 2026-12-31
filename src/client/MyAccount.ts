import { toFormData } from '../http/form-data';
import { AsaasList } from '../http/paginate';
import {
  IAccountFeesResponse,
  IAccountNumberResponse,
  IAccountOpeningPermissionResponse,
  IAccountStatus,
  ICommercialInfoResponse,
  IDeleteAccountParams,
  IDeleteAccountResponse,
  IListAccountWallets,
  IPaymentCheckoutConfigResponse,
  IUpdateCommercialInfo,
  IUpdatePaymentCheckoutConfig,
} from '../types';
import { BaseAPI } from './BaseAPI';

export class MyAccountAPI extends BaseAPI {
  async commercialInfo(): Promise<ICommercialInfoResponse> {
    return this.request(
      'Erro ao recuperar dados comerciais:',
      'GET',
      `/myAccount/commercialInfo`,
    );
  }

  async updateCommercialInfo(
    params?: IUpdateCommercialInfo,
  ): Promise<ICommercialInfoResponse> {
    return this.request(
      'Erro ao atualizar dados comerciais:',
      'PUT',
      '/myAccount/commercialInfo',
      { body: params },
    );
  }

  async updatePaymentCheckoutConfig(
    params: IUpdatePaymentCheckoutConfig,
  ): Promise<IPaymentCheckoutConfigResponse> {
    return this.request(
      'Erro ao salvar personalização da fatura:',
      'POST',
      `/myAccount/paymentCheckoutConfig`,
      { body: toFormData(params) },
    );
  }

  async paymentCheckoutConfig(): Promise<IPaymentCheckoutConfigResponse> {
    return this.request(
      'Erro ao recuperar personalização da fatura:',
      'GET',
      `/myAccount/paymentCheckoutConfig`,
    );
  }

  async accountNumber(): Promise<IAccountNumberResponse> {
    return this.request(
      'Erro ao recuperar número de conta no Asaas:',
      'GET',
      `/myAccount/accountNumber/`,
    );
  }

  async fees(): Promise<IAccountFeesResponse> {
    return this.request(
      'Erro ao recuperar taxas da conta:',
      'GET',
      `/myAccount/fees`,
    );
  }

  async status(): Promise<IAccountStatus> {
    return this.request(
      'Erro ao consultar situação cadastral da conta:',
      'GET',
      `/myAccount/status`,
    );
  }

  walletIds(): AsaasList<IListAccountWallets> {
    return this.requestList('Erro ao recuperar walletIds:', `/wallets`);
  }

  async delete(params?: IDeleteAccountParams): Promise<IDeleteAccountResponse> {
    return this.request(
      'Erro ao excluir subconta White Label:',
      'DELETE',
      `/myAccount/`,
      { query: params },
    );
  }

  /** Situação da consulta ao BC Protege+. */
  async accountOpeningPermission(): Promise<IAccountOpeningPermissionResponse> {
    return this.request(
      'Erro ao obter a situação da consulta ao BC Protege+:',
      'GET',
      '/myAccount/accountOpeningPermission/',
    );
  }

  /** Pede uma nova consulta ao BC Protege+. */
  async queryAccountOpeningPermission(): Promise<void> {
    return this.request(
      'Erro ao solicitar nova consulta ao BC Protege+:',
      'POST',
      '/myAccount/accountOpeningPermission/query',
      { responseType: 'none' },
    );
  }
}
