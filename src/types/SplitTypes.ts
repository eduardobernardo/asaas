import { IAsaasPagination } from './AsaasTypes';
import { AsaasQueries, AsaasSchemas, WithId } from './Schemas';

export type IPaidSplitResponse = WithId<
  AsaasSchemas['PaymentSplitGetResponseDTO']
>;

export type IListPaidSplitsParams = AsaasQueries['GET /payments/splits/paid'];

export type IListPaidSplitsResponse = IAsaasPagination<IPaidSplitResponse>;

export type IReceivedSplitResponse = WithId<
  AsaasSchemas['PaymentSplitReceivedGetResponseDTO']
>;

export type IListReceivedSplitsParams =
  AsaasQueries['GET /payments/splits/received'];

export type IListReceivedSplitsResponse =
  IAsaasPagination<IReceivedSplitResponse>;
