import { IAsaasPagination } from './AsaasTypes';
import { AsaasQueries, AsaasSchemas, WithRequired } from './Schemas';

export type IInvoiceTaxes = AsaasSchemas['InvoiceTaxesRequestDTO'];

export type ICreateInvoiceParams = AsaasSchemas['InvoiceSaveRequestDTO'];

export type IUpdateInvoiceParams = Partial<ICreateInvoiceParams>;

export type InvoiceStatusType =
  | AsaasSchemas['InvoiceGetResponseInvoiceStatus']
  /** Só aparece no evento `INVOICE_SYNCHRONIZED` e no filtro das assinaturas. */
  | 'SYNCHRONIZED';

export type IInvoiceResponse = Omit<
  WithRequired<
    AsaasSchemas['InvoiceGetResponseDTO'],
    | 'object'
    | 'id'
    | 'type'
    | 'statusDescription'
    | 'serviceDescription'
    | 'observations'
    | 'value'
    | 'deductions'
    | 'effectiveDate'
    | 'municipalServiceName'
    | 'taxes'
    | 'pdfUrl'
    | 'xmlUrl'
    | 'rpsSerie'
    | 'rpsNumber'
    | 'number'
    | 'validationCode'
    | 'estimatedTaxesDescription'
  >,
  'status'
> & { status: InvoiceStatusType };

/** A documentação grafa estes filtros como `[Ge]` e `[Le]`. */
export type IListInvoicesParams = AsaasQueries['GET /invoices'];

export type IListInvoicesResponse = IAsaasPagination<IInvoiceResponse>;

export type ICancelInvoiceParams = AsaasSchemas['InvoiceCancelRequestDTO'];
