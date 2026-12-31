import { IAsaasPagination, ICity } from './AsaasTypes';
import { IAsaasFile } from './InputTypes';
import { AsaasQueries, AsaasSchemas, WithId, WithRequired } from './Schemas';
import { ICreateWebhookParams } from './WebhookTypes';

/* ---------------- MY ACCOUNT ---------------- */

export type PersonType = 'FISICA' | 'JURIDICA';

export type CompanyType = AsaasSchemas['AccountSaveRequestCompanyType'];

export type TaxRegimeType = AsaasSchemas['AccountSaveRequestCustomerTaxRegime'];

export type IUpdateCommercialInfo =
  AsaasSchemas['AccountInfoSaveRequestDTO'] & { name?: string };

export type CommercialInfoStatusType =
  AsaasSchemas['AccountInfoGetResponseStatus'];

export type ICommercialInfoResponse = Omit<
  Required<AsaasSchemas['AccountInfoGetResponseDTO']>,
  | 'availableCompanyNames'
  | 'city'
  | 'commercialInfoExpiration'
  | 'companyType'
  | 'taxRegime'
> & {
  /** Somente pessoa jurídica. */
  companyType: CompanyType | null;
  taxRegime?: TaxRegimeType | null;
  city: ICity;
  /** Faixa de renda. Não aparece na documentação atual. */
  incomeRange?: string | null;
  availableCompanyNames?: string[];
  commercialInfoExpiration?: AsaasSchemas['AccountInfoCommercialInfoExpirationResponseDTO'];
};

export type IUpdatePaymentCheckoutConfig = Omit<
  AsaasSchemas['PaymentCheckoutConfigSaveRequestDTO'],
  'logoFile'
> & { logoFile?: IAsaasFile };

export type UpdatePaymentCheckoutConfigStatusType =
  | 'AWAITING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED';

export type IPaymentCheckoutConfigResponse = Required<
  AsaasSchemas['PaymentCheckoutConfigGetResponseDTO']
>;

export type IAccountNumberResponse = Required<
  AsaasSchemas['MyAccountGetAccountNumberResponseDTO']
>;

type DeepRequired<T> = {
  [K in keyof T]-?: NonNullable<T[K]> extends object
    ? DeepRequired<NonNullable<T[K]>>
    : T[K];
};

export type IAccountFeesResponse = DeepRequired<
  AsaasSchemas['MyAccountGetAccountFeesResponseDTO']
>;

export type AccountStatusType =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'AWAITING_APPROVAL';

export type IAccountStatus = WithRequired<
  AsaasSchemas['MyAccountGetStatusResponseDTO'],
  'id' | 'commercialInfo' | 'bankAccountInfo' | 'documentation' | 'general'
>;

export interface IWallet {
  object: string;
  id: string;
}

export type IListAccountWallets = IAsaasPagination<IWallet>;

export interface IDeleteAccountParams {
  /** Motivo da remoção. */
  removeReason?: string;
}

export interface IDeleteAccountResponse {
  observations: string;
}

/** Situação da consulta ao BC Protege+. */
export type IAccountOpeningPermissionResponse =
  AsaasSchemas['MyAccountFindBacenAccountOpeningPermissionResponseDTO'];

/* ---------------- ACCOUNTS ---------------- */

export type AccessTokenPermissionName =
  AsaasSchemas['CustomerApiAccessTokenPermissionRequestCustomerApiAccessTokenPermissionName'];

export type IAccessTokenPermission =
  AsaasSchemas['CustomerApiAccessTokenPermissionRequestDTO'];

/** Chave de API criada junto com a subconta. */
export type IAccessTokenConfig =
  AsaasSchemas['AccountSaveAccessTokenConfigRequestDTO'];

export type ICreateAccountParams = Omit<
  AsaasSchemas['AccountSaveRequestDTO'],
  'webhooks'
> & { webhooks?: ICreateWebhookParams[] };

export type IncomingRangeType =
  | 'UP_TO_5K'
  | 'FROM_5K_TO_10K'
  | 'FROM_10K_TO_20K'
  | 'ABOVE_20K'
  | 'UP_TO_50K'
  | 'FROM_50K_TO_100K'
  | 'FROM_100K_TO_250K'
  | 'FROM_250K_TO_1MM'
  | 'FROM_1MM_TO_5MM'
  | 'ABOVE_5MM';

export type IAccountResponse = Omit<
  WithRequired<
    AsaasSchemas['AccountGetResponseDTO'],
    | 'object'
    | 'id'
    | 'name'
    | 'email'
    | 'cpfCnpj'
    | 'personType'
    | 'phone'
    | 'mobilePhone'
    | 'address'
    | 'addressNumber'
    | 'complement'
    | 'province'
    | 'postalCode'
    | 'city'
    | 'state'
    | 'country'
    | 'tradingName'
    | 'walletId'
  >,
  'accountNumber' | 'birthDate' | 'companyType' | 'site'
> & {
  accountNumber: IAccountNumberResponse;
  /** Somente pessoa física. */
  birthDate?: string | null;
  /** Somente pessoa jurídica. */
  companyType?: CompanyType | null;
  site?: string | null;
  /** Renda ou faturamento. Não aparecem na documentação atual da resposta. */
  incomeValue?: number | null;
  incomeRange?: IncomingRangeType | null;
};

export type IAccountResponseWithApiKey = IAccountResponse & {
  apiKey: string;
  accessToken?: IAccountAccessToken;
};

export type IAccountAccessTokenInfo = Omit<
  WithRequired<
    AsaasSchemas['CustomerApiAccessTokenBaseResponseDTO'],
    'id' | 'name' | 'enabled' | 'dateCreated'
  >,
  'disabledReason' | 'expirationDate' | 'projectedExpirationDateByLackOfUse'
> & {
  disabledReason?:
    | AsaasSchemas['CustomerApiAccessTokenBaseResponseCustomerApiAccessTokenDisabledReason']
    | null;
  expirationDate?: string | null;
  projectedExpirationDateByLackOfUse?: string | null;
};

/** Só a resposta da criação traz a `apiKey`: guarde-a. */
export type IAccountAccessToken = IAccountAccessTokenInfo & { apiKey: string };

export interface IListAccountAccessTokensResponse {
  accessTokens: IAccountAccessTokenInfo[];
}

export type ICreateAccountAccessTokenParams =
  AsaasSchemas['CustomerApiAccessTokenSaveRequestDTO'];

export type IUpdateAccountAccessTokenParams =
  AsaasSchemas['CustomerApiAccessTokenUpdateRequestDTO'];

export type IListAccountsParams = AsaasQueries['GET /accounts'];

export type IListAccountsResponse = IAsaasPagination<IAccountResponse>;

/* ---------------- DOCUMENTS ---------------- */

export type IAccountDocumentsResponse =
  AsaasSchemas['AccountDocumentShowResponseDTO'];

export type IAccountDocumentResponse = WithId<
  AsaasSchemas['AccountDocumentGetResponseDTO']
>;

export type ISendAccountDocumentParams =
  AsaasSchemas['AccountDocumentSaveRequestDTO'];

export type IUpdateAccountDocumentParams =
  AsaasSchemas['AccountDocumentUpdateRequestDTO'];

/* ---------------- ESCROW ---------------- */

export type IEscrowConfig = AsaasSchemas['AccountPaymentEscrowConfigDTO'];

export type IPaymentEscrowResponse = WithId<
  AsaasSchemas['PaymentEscrowGetResponseDTO']
>;

/* ---------------- SANDBOX ---------------- */

export type IUpdateSandboxAccountOpeningPermissionParams =
  AsaasSchemas['BacenAccountOpeningPermissionSandboxUpdateStatusRequestDTO'];
