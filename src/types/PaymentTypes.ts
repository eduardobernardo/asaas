import { IAsaasPagination } from './AsaasTypes';
import { AsaasSchemas, WithId } from './Schemas';

/** Paga com os dados do cartão ou com o token de um cartão já salvo. */
export type IPayWithCardParams = Pick<
  AsaasSchemas['PaymentPayWithCardRequestDTO'],
  'cardType'
> &
  (
    | { card: AsaasSchemas['PaymentCardRequestDTO']; cardToken?: undefined }
    | { cardToken: string; card?: undefined }
  );

export type ISimulatePaymentParams = AsaasSchemas['PaymentSimulateRequestDTO'];

export type ISimulatePaymentResponse =
  AsaasSchemas['PaymentSimulateResponseDTO'];

export type IPaymentViewingInfoResponse =
  AsaasSchemas['PaymentViewingInfoResponseDTO'];

export type IRefundBankSlipResponse =
  AsaasSchemas['PaymentBankSlipRefundResponseDTO'];

export type IListContractualEffectRestrictionsResponse = IAsaasPagination<
  AsaasSchemas['ReceivableRegistrationRestrictionItemDTO']
>;

export type IPaymentDocumentResponse = WithId<
  AsaasSchemas['PaymentDocumentGetResponseDTO']
>;

export type IListPaymentDocumentsResponse =
  IAsaasPagination<IPaymentDocumentResponse>;

export type IUploadPaymentDocumentParams =
  AsaasSchemas['PaymentDocumentSaveRequestDTO'];

export type IUpdatePaymentDocumentParams =
  AsaasSchemas['PaymentDocumentUpdateRequestDTO'];
