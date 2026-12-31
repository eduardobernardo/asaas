import { AsaasError } from '../errors/AsaasError';
import { HttpClient, HttpMethod, IRequestOptions } from '../http/HttpClient';
import { AsaasList, paginate, rejectedList } from '../http/paginate';
import { APIOptions, IAsaasPagination } from '../types/AsaasTypes';

export class BaseAPI {
  protected printError: boolean;

  constructor(private http: HttpClient, options: APIOptions = {}) {
    this.printError = options.printError ?? false;
  }

  /** `errorMessage` só é usada no log, quando `printError` está ligado. */
  protected async request<T>(
    errorMessage: string,
    method: HttpMethod,
    path: string,
    options?: IRequestOptions,
  ): Promise<T> {
    try {
      return await this.http.request<T>(method, path, options);
    } catch (error) {
      if (this.printError) console.error(errorMessage, describe(error));
      throw error;
    }
  }

  protected requestList<TPage extends IAsaasPagination<unknown>>(
    errorMessage: string,
    path: string | (() => string),
    query: object = {},
  ): AsaasList<TPage> {
    let resolvedPath: string;
    try {
      resolvedPath = typeof path === 'function' ? path() : path;
    } catch (error) {
      return rejectedList<TPage>(error);
    }
    return paginate<TPage>(resolvedPath, query, (pageQuery) =>
      this.request(errorMessage, 'GET', resolvedPath, { query: pageQuery }),
    );
  }
}

function describe(error: unknown) {
  if (!(error instanceof AsaasError)) return String(error);
  const { message, code, method, url, status, errors } = error;
  return { message, code, method, url, status, errors };
}
