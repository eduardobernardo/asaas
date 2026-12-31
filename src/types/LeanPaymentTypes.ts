import { IAsaasPagination } from './AsaasTypes';
import { AsaasQueries, AsaasSchemas, WithId } from './Schemas';

/** Cobrança com dados resumidos: os vínculos vêm como `customerId` etc. */
export type ILeanPaymentResponse = WithId<
  AsaasSchemas['PaymentLeanGetResponseDTO']
>;

export type IListLeanPaymentsParams = AsaasQueries['GET /lean/payments'];

export type IListLeanPaymentsResponse = IAsaasPagination<ILeanPaymentResponse>;

export type IUpdateLeanPaymentParams = AsaasSchemas['PaymentUpdateRequestDTO'];
