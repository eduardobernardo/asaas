import { AsaasDateInput, IAsaasPagination } from './AsaasTypes';
import { AsaasQueries, AsaasSchemas } from './Schemas';

export type ICreateBillParams = Omit<
  AsaasSchemas['BillSaveRequestDTO'],
  'scheduleDate'
> & { scheduleDate?: AsaasDateInput };

export type BillStatusType = AsaasSchemas['BillGetResponseBillStatus'];

export type IBillResponse = Required<AsaasSchemas['BillGetResponseDTO']>;

export type IListBillsParams = AsaasQueries['GET /bill'];

export type IListBillsResponse = IAsaasPagination<IBillResponse>;

export type IListSimulateBillParams = AsaasSchemas['BillSimulateRequestDTO'];

export type IBankSlipInfoResponse = Required<
  AsaasSchemas['BillSimulateBankSlipInfoResponseDTO']
>;

export interface ISimulateBillResponse
  extends Required<AsaasSchemas['BillSimulateResponseDTO']> {
  bankSlipInfo: IBankSlipInfoResponse;
}
