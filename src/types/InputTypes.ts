/**
 * Data de entrada. Strings seguem como estão e devem ser `YYYY-MM-DD`; um
 * `Date` é enviado nesse formato, com o dia em UTC.
 */
export type AsaasDateInput = string | Date;

/** Arquivo enviado em uma requisição `multipart/form-data`. */
export interface IAsaasFile {
  /** Conteúdo do arquivo; um `Buffer` serve. */
  content: Uint8Array;
  /** Nome com extensão, por exemplo `contrato.pdf`. */
  fileName: string;
  /** Tipo MIME, por exemplo `application/pdf`. */
  contentType?: string;
}
