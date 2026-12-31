import { IAsaasPagination } from './AsaasTypes';
import { AsaasQueries, AsaasSchemas, WithRequired } from './Schemas';

export type IBank = AsaasSchemas['TransferBankSaveRequestDTO'];

export type IBankAccount = AsaasSchemas['TransferBankAccountSaveRequestDTO'] & {
  bank: IBank;
};

export type ICreateTransferParams = Omit<
  AsaasSchemas['TransferSaveRequestDTO'],
  'bankAccount' | 'recurring'
> & {
  /** Obrigatório apenas quando a transferência não é para uma chave Pix. */
  bankAccount?: IBankAccount;
  /** Somente transferências Pix. */
  recurring?: ITransferRecurring;
};

export interface ITransferRecurring {
  frequency: 'WEEKLY' | 'MONTHLY';
  /** Quantidade de repetições, incluindo esta transferência. */
  quantity: number;
}

export type BankAccountType = 'CONTA_CORRENTE' | 'CONTA_POUPANCA';

export type OperationType = 'PIX' | 'TED';

export type OperationResponseType = 'PIX' | 'TED' | 'INTERNAL';

export type PixAddressKeyType = 'CPF' | 'CNPJ' | 'EMAIL' | 'PHONE' | 'EVP';

export type TransferType = 'ASAAS_ACCOUNT' | 'BANK_ACCOUNT';

export type TransferStatusType =
  AsaasSchemas['TransferGetResponseTransferStatus'];

export type IBankResponse = Required<
  AsaasSchemas['TransferBankGetResponseDTO']
>;

export type IBankAccountResponse = Omit<
  WithRequired<
    AsaasSchemas['TransferBankAccountGetResponseDTO'],
    | 'ownerName'
    | 'cpfCnpj'
    | 'agency'
    | 'account'
    | 'accountDigit'
    | 'pixAddressKey'
  >,
  'bank'
> & { bank: IBankResponse };

export type ITransferResponse = Omit<
  WithRequired<
    AsaasSchemas['TransferGetResponseDTO'],
    | 'object'
    | 'id'
    | 'value'
    | 'description'
    | 'scheduleDate'
    | 'dateCreated'
    | 'netValue'
    | 'status'
    | 'transferFee'
    | 'effectiveDate'
    | 'endToEndIdentifier'
    | 'authorized'
    | 'failReason'
    | 'transactionReceiptUrl'
    | 'operationType'
  >,
  'type' | 'bankAccount'
> & {
  /** O enum da documentação não bate com o exemplo dela, que é o usado aqui. */
  type: TransferType;
  /** Não vem em transferências para outra conta Asaas. */
  bankAccount?: IBankAccountResponse | null;
};

export type ICreateInternalTransferParams =
  AsaasSchemas['TransferSaveInternalTransferRequestDTO'];

export type ITransferInternalResponse = ITransferResponse & {
  walletId: string;
  /** Conta de destino. */
  account?: AsaasSchemas['TransferSaveInternalTransferAccountDTO'];
};

export type IListTransfersParams = Omit<
  AsaasQueries['GET /transfers'],
  'type'
> & {
  type?: TransferType;
  offset?: number;
  limit?: number;
};

export type IListTransfersResponse = IAsaasPagination<ITransferResponse>;

export interface IListSimulateTransferParams {
  identificationField?: string;
  barCode?: string;
}
