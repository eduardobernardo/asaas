import { AsaasError, IAsaasErrorItem } from '../errors/AsaasError';
import { AsaasOptions } from '../types/AsaasTypes';
import { formatDate, serializeDates } from '../utils/serialize-dates';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface IRequestOptions {
  query?: object;
  /** Enviado como JSON, a não ser que já seja um `FormData`. */
  body?: object;
  /** `bytes` para arquivos; `none` quando a API não devolve corpo. */
  responseType?: 'json' | 'bytes' | 'none';
}

export interface IHttpClientOptions
  extends Pick<
    AsaasOptions,
    'fetch' | 'maxRetries' | 'maxRetryDelay' | 'timeout' | 'userAgent'
  > {
  apiKey: string;
  baseUrl: string;
}

const DEFAULT_TIMEOUT = 60_000;
const DEFAULT_MAX_RETRIES = 2;
const DEFAULT_MAX_RETRY_DELAY = 60_000;
/** A documentação pede para não repetir imediatamente após um 429. */
const MIN_RETRY_DELAY = 1000;

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

export class HttpClient {
  // Privado de verdade: `console.log(client)` não pode mostrar a API key.
  readonly #apiKey: string;
  private readonly baseUrl: string;
  private readonly userAgent: string;
  private readonly timeout: number;
  private readonly maxRetries: number;
  private readonly maxRetryDelay: number;
  private readonly customFetch?: typeof fetch;

  constructor(options: IHttpClientOptions) {
    this.#apiKey = options.apiKey;
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.userAgent = options.userAgent ?? 'npm/asaas';
    this.timeout = options.timeout ?? DEFAULT_TIMEOUT;
    this.maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
    this.maxRetryDelay = options.maxRetryDelay ?? DEFAULT_MAX_RETRY_DELAY;
    this.customFetch = options.fetch;
  }

  /**
   * Só um `GET` é repetido sozinho. Depois de um timeout ou queda de rede não
   * há como saber se uma escrita foi processada, e repeti-la poderia duplicar
   * uma cobrança ou transferência.
   */
  async request<T>(
    method: HttpMethod,
    path: string,
    options: IRequestOptions = {},
  ): Promise<T> {
    const url = this.buildUrl(path, options.query);
    const init = this.buildInit(method, path, options.body);

    for (let attempt = 0; ; attempt++) {
      try {
        return await this.send<T>(method, path, url, init, options);
      } catch (error) {
        const canRetry = method === 'GET' && attempt < this.maxRetries;
        const delay = canRetry
          ? retryDelay(error, attempt, this.maxRetryDelay)
          : null;
        if (delay === null) throw error;
        await sleep(delay);
      }
    }
  }

  private buildUrl(path: string, query: object = {}): string {
    const params = new URLSearchParams();
    for (const [name, value] of Object.entries(query)) {
      for (const item of Array.isArray(value) ? value : [value]) {
        if (item === undefined || item === null) continue;
        params.append(
          name,
          item instanceof Date ? formatDate(item) : String(item),
        );
      }
    }
    const search = params.toString();
    return `${this.baseUrl}${path}${search && `?${search}`}`;
  }

  private buildInit(
    method: HttpMethod,
    path: string,
    body?: object,
  ): RequestInit {
    let headers: Headers;
    try {
      headers = new Headers({
        accept: 'application/json, */*',
        'user-agent': this.userAgent,
      });
      if (this.#apiKey) headers.set('access_token', this.#apiKey);
    } catch {
      // A mensagem original traz o valor do header, ou seja, a API key.
      throw new AsaasError({
        message: 'A API key ou o userAgent tem caracteres inválidos',
        code: 'INVALID_HEADER',
        method,
        url: path,
      });
    }
    if (body === undefined) return { method, headers };
    if (body instanceof FormData) return { method, headers, body };
    headers.set('content-type', 'application/json');
    return { method, headers, body: JSON.stringify(serializeDates(body)) };
  }

  private async send<T>(
    method: HttpMethod,
    path: string,
    url: string,
    init: RequestInit,
    { responseType = 'json' }: IRequestOptions,
  ): Promise<T> {
    let response: Response;
    let bytes: Uint8Array;
    try {
      response = await (this.customFetch ?? fetch)(url, {
        ...init,
        signal: this.timeout > 0 ? AbortSignal.timeout(this.timeout) : null,
      });
      bytes = new Uint8Array(await response.arrayBuffer());
    } catch (error) {
      throw new AsaasError({ ...describeFailure(error), method, url: path });
    }

    const { status } = response;
    if (!response.ok) {
      const errors = readErrors(parseJson(bytes));
      const descriptions = errors.flatMap((item) => item.description ?? []);
      throw new AsaasError({
        message: descriptions.join(' ') || `A API do Asaas respondeu ${status}`,
        status,
        code: errors[0]?.code,
        errors,
        retryAfter: readRetryAfter(response),
        method,
        url: path,
      });
    }

    if (responseType === 'bytes') return bytes as T;
    if (responseType === 'none' || bytes.length === 0) return undefined as T;
    const data = parseJson(bytes);
    if (data === undefined) {
      throw new AsaasError({
        message: `A API do Asaas respondeu ${status} com um corpo que não é JSON`,
        status,
        code: 'INVALID_RESPONSE',
        method,
        url: path,
      });
    }
    return data as T;
  }
}

function parseJson(bytes: Uint8Array): unknown {
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return undefined;
  }
}

/** Copia só `code` e `description` de cada erro. */
function readErrors(data: unknown): IAsaasErrorItem[] {
  const errors = (data as { errors?: unknown } | null | undefined)?.errors;
  if (!Array.isArray(errors)) return [];
  const text = (value: unknown) =>
    typeof value === 'string' ? value : undefined;
  return errors.flatMap((item) => {
    if (item === null || typeof item !== 'object') return [];
    const record = item as { code?: unknown; description?: unknown };
    const code = text(record.code);
    const description = text(record.description);
    return code !== undefined || description !== undefined
      ? [{ code, description }]
      : [];
  });
}

/** `RateLimit-Reset` ou `Retry-After` no 429; `Retry-After` no bloqueio com 403. */
function readRetryAfter({ status, headers }: Response): number | undefined {
  let value: string | null = null;
  if (status === 429) {
    value = headers.get('ratelimit-reset') ?? headers.get('retry-after');
  } else if (status === 403) {
    value = headers.get('retry-after');
  }
  const seconds = value ? Number(value) : NaN;
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
}

/** Descreve uma falha do `fetch` sem copiar a mensagem nem o erro dela. */
function describeFailure(error: unknown) {
  const { name, cause } = (error ?? {}) as { name?: string; cause?: unknown };
  if (name === 'TimeoutError') {
    return {
      message: 'A API do Asaas não respondeu dentro do tempo limite',
      code: 'TIMEOUT',
    };
  }
  const code = (cause as { code?: unknown } | undefined)?.code;
  return {
    message: 'Não foi possível se comunicar com a API do Asaas',
    code:
      typeof code === 'string' && /^[A-Z0-9_]+$/.test(code)
        ? code
        : 'NETWORK_ERROR',
  };
}

/** Milissegundos até a próxima tentativa, ou `null` se não vale repetir. */
function retryDelay(
  error: unknown,
  attempt: number,
  maxRetryDelay: number,
): number | null {
  if (!(error instanceof AsaasError)) return null;
  const isRateLimit = error.status === 429;
  if (!isRateLimit && error.status !== undefined) return null;
  const base =
    isRateLimit && error.retryAfter !== undefined
      ? error.retryAfter * 1000
      : MIN_RETRY_DELAY * 2 ** attempt;
  const wait = Math.max(base, MIN_RETRY_DELAY);
  if (wait > maxRetryDelay) return null;
  // A variação evita que chamadas paralelas voltem todas juntas.
  return Math.min(wait + Math.random() * 250, maxRetryDelay);
}
