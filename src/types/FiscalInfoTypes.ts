import { IAsaasPagination } from './AsaasTypes';
import { AsaasQueries, AsaasSchemas } from './Schemas';

export type IFiscalInfoResponse = AsaasSchemas['FiscalInfoGetResponseDTO'];

export type ISaveFiscalInfoParams = AsaasSchemas['FiscalInfoSaveRequestDTO'];

export type IFiscalInfoMunicipalOptionsResponse =
  AsaasSchemas['FiscalInfoMunicipalOptionsGetResponseDTO'];

export type IUpdateNationalPortalParams =
  AsaasSchemas['FiscalInfoUpdateUseNationalPortalRequestDTO'];

export type IUpdateNationalPortalResponse =
  AsaasSchemas['FiscalInfoUpdateUseNationalPortalResponseDTO'];

export type IFiscalInfoPreferencesResponse =
  AsaasSchemas['FiscalInfoPreferencesGetResponseDTO'];

export type IUpdateFiscalInfoPreferencesParams =
  AsaasSchemas['FiscalInfoPreferencesSaveRequestDTO'];

export type IListFiscalServicesParams =
  AsaasQueries['GET /fiscalInfo/services'];

export type IListFiscalServicesResponse = IAsaasPagination<
  AsaasSchemas['FiscalInfoListMunicipalServicesResponseDataDTO']
>;

export type IListFederalServiceCodesParams =
  AsaasQueries['GET /fiscalInfo/federalServiceCodes'];

export type IListFederalServiceCodesResponse = IAsaasPagination<
  AsaasSchemas['FiscalInfoFederalServiceCodeResponseDTO']
>;

export type IListNbsCodesParams = AsaasQueries['GET /fiscalInfo/nbsCodes'];

export type IListNbsCodesResponse = IAsaasPagination<
  AsaasSchemas['FiscalInfoListInvoiceNbsCodesResponseDataDTO']
>;

export type IListOperationIndicatorCodesParams =
  AsaasQueries['GET /fiscalInfo/operationIndicatorCodes'];

export type IListOperationIndicatorCodesResponse = IAsaasPagination<
  AsaasSchemas['FiscalInfoOperationIndicatorCodeResponseDTO']
>;

export type IListTaxClassificationCodesParams =
  AsaasQueries['GET /fiscalInfo/taxClassificationCodes'];

export type IListTaxClassificationCodesResponse = IAsaasPagination<
  AsaasSchemas['FiscalInfoTaxClassificationCodeResponseDTO']
>;

export type IListTaxSituationCodesParams =
  AsaasQueries['GET /fiscalInfo/taxSituationCodes'];

export type IListTaxSituationCodesResponse = IAsaasPagination<
  AsaasSchemas['FiscalInfoTaxSituationCodeResponseDTO']
>;
