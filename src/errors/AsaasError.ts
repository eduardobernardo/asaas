export interface IAsaasErrorItem {
  code?: string;
  description?: string;
}

export interface IAsaasErrorDetails {
  message: string;
  method: string;
  url: string;
  status?: number;
  code?: string;
  errors?: IAsaasErrorItem[];
  retryAfter?: number;
}

/**
 * Falha em uma chamada à API. Só carrega o que está listado aqui: a API key,
 * os headers, a query e o corpo da requisição nunca entram no erro, nem por
 * `cause`. Por isso o erro original do `fetch` é descartado.
 */
export class AsaasError extends Error {
  readonly name = 'AsaasError';
  /** Status HTTP, ou `undefined` se não houve resposta. */
  readonly status?: number;
  /**
   * Código do primeiro erro retornado pela API ou, sem resposta, da falha:
   * `TIMEOUT`, `NETWORK_ERROR` ou o código do sistema, como `ECONNREFUSED`.
   */
  readonly code?: string;
  /** Erros retornados pela API. */
  readonly errors: IAsaasErrorItem[];
  readonly method: string;
  /** Caminho chamado, sem a query. */
  readonly url: string;
  /** Segundos até o limite da API ser liberado, quando ela informa. */
  readonly retryAfter?: number;

  constructor(details: IAsaasErrorDetails) {
    super(details.message);
    this.status = details.status;
    this.code = details.code;
    this.errors = details.errors ?? [];
    this.method = details.method;
    this.url = details.url;
    this.retryAfter = details.retryAfter;
  }
}
