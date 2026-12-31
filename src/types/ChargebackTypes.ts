import { IAsaasPagination } from './AsaasTypes';
import { IAsaasFile } from './InputTypes';
import { AsaasQueries, AsaasSchemas, WithId } from './Schemas';

export type IChargebackResponse = WithId<
  AsaasSchemas['PaymentChargebackResponseDTO']
>;

export type IListChargebacksParams = AsaasQueries['GET /chargebacks'];

export type IListChargebacksResponse = IAsaasPagination<IChargebackResponse>;

export interface IDisputeChargebackParams {
  /** No máximo 11 arquivos. */
  files: IAsaasFile | IAsaasFile[];
}

export type IDisputeChargebackResponse =
  AsaasSchemas['ChargebackSaveDisputeResponseDTO'];
