import { IAsaasPagination } from './AsaasTypes';
import { AsaasQueries, AsaasSchemas, WithId } from './Schemas';

export type ICreateCreditBureauReportParams =
  AsaasSchemas['CreditBureauReportSaveRequestDTO'];

export type ICreditBureauReportResponse = WithId<
  AsaasSchemas['CreditBureauReportGetResponseDTO']
>;

export type IListCreditBureauReportsParams =
  AsaasQueries['GET /creditBureauReport'];

export type IListCreditBureauReportsResponse =
  IAsaasPagination<ICreditBureauReportResponse>;
