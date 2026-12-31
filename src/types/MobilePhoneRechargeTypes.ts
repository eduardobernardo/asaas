import { IAsaasPagination } from './AsaasTypes';
import { AsaasQueries, AsaasSchemas, WithId } from './Schemas';

export type ICreateMobilePhoneRechargeParams =
  AsaasSchemas['MobilePhoneRechargeSaveRequestDTO'];

export type IMobilePhoneRechargeResponse = WithId<
  AsaasSchemas['MobilePhoneRechargeGetResponseDTO']
>;

export type IListMobilePhoneRechargesParams =
  AsaasQueries['GET /mobilePhoneRecharges'];

export type IListMobilePhoneRechargesResponse =
  IAsaasPagination<IMobilePhoneRechargeResponse>;

export type IMobilePhoneProviderResponse =
  AsaasSchemas['MobilePhoneRechargeFindProviderResponseDTO'];
