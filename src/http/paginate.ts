import { AsaasError } from '../errors/AsaasError';
import { IAsaasPagination } from '../types/AsaasTypes';

/** Padrão da API quando `limit` não é informado. */
const DEFAULT_LIMIT = 10;

/**
 * Resultado de uma listagem. Com `await`, é a página pedida; com `for await`,
 * percorre os itens dela e das próximas, buscando cada página quando precisa.
 */
export type AsaasList<TPage extends IAsaasPagination<unknown>> =
  Promise<TPage> & AsyncIterable<TPage['data'][number]>;

export function rejectedList<TPage extends IAsaasPagination<unknown>>(
  error: unknown,
): AsaasList<TPage> {
  const rejected = Promise.reject<TPage>(error);
  rejected.catch(() => undefined);
  async function* iterate(): AsyncGenerator<unknown> {
    yield* (await rejected).data;
  }
  return Object.assign(rejected, {
    [Symbol.asyncIterator]: iterate,
  }) as AsaasList<TPage>;
}

export function paginate<TPage extends IAsaasPagination<unknown>>(
  path: string,
  query: { offset?: number; limit?: number },
  fetchPage: (query: object) => Promise<TPage>,
): AsaasList<TPage> {
  const firstPage = fetchPage(query);
  // Evita UnhandledPromiseRejection se o chamador guardar a lista antes de ler.
  firstPage.catch(() => undefined);

  async function* iterate(): AsyncGenerator<unknown> {
    let offset = query.offset ?? 0;
    let page = await firstPage;
    for (;;) {
      yield* page.data;
      const limit = query.limit ?? page.limit ?? DEFAULT_LIMIT;
      // Nem toda listagem documenta `hasMore`.
      const hasMore = page.hasMore ?? page.data.length >= limit;
      if (!hasMore || page.data.length === 0) return;

      offset += page.data.length;
      page = await fetchPage({ ...query, offset });
      if (page.offset !== undefined && page.offset !== offset) {
        // Sem isto, um endpoint que ignora `offset` repetiria a mesma página
        // para sempre.
        throw new AsaasError({
          message: 'A API do Asaas não avançou para a próxima página',
          code: 'INVALID_PAGINATION',
          method: 'GET',
          url: path,
        });
      }
    }
  }

  return Object.assign(firstPage, {
    [Symbol.asyncIterator]: iterate,
  }) as AsaasList<TPage>;
}
