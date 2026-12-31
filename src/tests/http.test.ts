import { AsaasClient, AsaasError, AsaasOptions } from '../index';

type Fetch = jest.Mock<Promise<Response>, [string, RequestInit]>;

const json = (body: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(body), init);
const rateLimited = (headers?: Record<string, string>) =>
  json({ errors: [] }, { status: 429, headers });
const networkFailure = () =>
  Promise.reject(
    Object.assign(new TypeError('fetch failed'), {
      cause: Object.assign(new Error(), { code: 'ECONNRESET' }),
    }),
  );

function setup(options: AsaasOptions = {}) {
  const fetch: Fetch = jest.fn();
  const client = new AsaasClient('key', {
    fetch: fetch as unknown as typeof globalThis.fetch,
    ...options,
  });
  return { client, fetch };
}

describe('retries', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    // Sem a variação aleatória, para conferir a espera exata.
    jest.spyOn(Math, 'random').mockReturnValue(0);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('waits for RateLimit-Reset before repeating a GET', async () => {
    const { client, fetch } = setup();
    fetch
      .mockResolvedValueOnce(rateLimited({ 'RateLimit-Reset': '30' }))
      .mockResolvedValueOnce(json({ balance: 1 }));

    const balance = client.finance.balance();
    await jest.advanceTimersByTimeAsync(29_999);
    expect(fetch).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);

    await expect(balance).resolves.toEqual({ balance: 1 });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test('caps jitter at maxRetryDelay instead of aborting the retry', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.99);
    const { client, fetch } = setup();
    fetch
      .mockResolvedValueOnce(rateLimited({ 'RateLimit-Reset': '60' }))
      .mockResolvedValueOnce(json({ balance: 1 }));

    const balance = client.finance.balance();
    await jest.advanceTimersByTimeAsync(59_999);
    expect(fetch).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);

    await expect(balance).resolves.toEqual({ balance: 1 });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test('falls back to Retry-After on a 429 without RateLimit-Reset', async () => {
    const { client, fetch } = setup();
    fetch
      .mockResolvedValueOnce(rateLimited({ 'Retry-After': '5' }))
      .mockResolvedValueOnce(json({ balance: 1 }));

    const balance = client.finance.balance();
    await jest.advanceTimersByTimeAsync(4_999);
    expect(fetch).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);

    await expect(balance).resolves.toEqual({ balance: 1 });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test.each([
    ['a 429 without headers', () => Promise.resolve(rateLimited())],
    [
      'an immediate reset',
      () => Promise.resolve(rateLimited({ 'RateLimit-Reset': '0' })),
    ],
    ['a network failure', networkFailure],
  ])('never repeats immediately after %s', async (_, failure) => {
    const { client, fetch } = setup();
    fetch.mockImplementationOnce(failure).mockResolvedValueOnce(json({}));

    const balance = client.finance.balance();
    await jest.advanceTimersByTimeAsync(999);
    expect(fetch).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);

    await expect(balance).resolves.toEqual({});
  });

  test.each([
    [undefined, 3],
    [4, 5],
    [0, 1],
  ])('maxRetries %s means %i attempts', async (maxRetries, attempts) => {
    const { client, fetch } = setup({ maxRetries });
    fetch.mockImplementation(networkFailure);

    const balance = client.finance.balance();
    const failure = expect(balance).rejects.toMatchObject({
      code: 'ECONNRESET',
    });
    await jest.runAllTimersAsync();

    await failure;
    expect(fetch).toHaveBeenCalledTimes(attempts);
  });

  test('gives up at once when the limit takes too long to reset', async () => {
    const { client, fetch } = setup();
    fetch.mockResolvedValue(rateLimited({ 'RateLimit-Reset': '43200' }));

    await expect(client.finance.balance()).rejects.toMatchObject({
      status: 429,
      retryAfter: 43200,
    });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test.each([400, 401, 403, 404, 500, 503])(
    'does not repeat a GET after status %i',
    async (status) => {
      const { client, fetch } = setup();
      fetch.mockResolvedValue(
        json({}, { status, headers: { 'Retry-After': '1' } }),
      );
      await expect(client.finance.balance()).rejects.toMatchObject({ status });
      expect(fetch).toHaveBeenCalledTimes(1);
    },
  );

  const writes: [string, (client: AsaasClient) => Promise<unknown>][] = [
    [
      'POST',
      (c) =>
        c.payments.new({
          customer: 'cus_1',
          billingType: 'PIX',
          value: 1,
          dueDate: '2027-01-01',
        }),
    ],
    ['PUT', (c) => c.webhooks.updateById('1', {})],
    ['DELETE', (c) => c.payments.delete('1')],
  ];
  describe.each(writes)('%s', (method, call) => {
    test.each([
      ['a 429', () => Promise.resolve(rateLimited({ 'RateLimit-Reset': '1' }))],
      ['a network failure', networkFailure],
    ])('is never repeated after %s', async (_, failure) => {
      const { client, fetch } = setup({ maxRetries: 5 });
      fetch.mockImplementation(failure);

      await expect(call(client)).rejects.toBeInstanceOf(AsaasError);
      await jest.runAllTimersAsync();

      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch.mock.calls[0][1].method).toBe(method);
    });
  });
});

describe('timeout', () => {
  const never: typeof globalThis.fetch = (_, init) =>
    new Promise((_, reject) => {
      const signal = init?.signal;
      // Mantém o processo vivo: o timer de AbortSignal.timeout não segura.
      const alive = setInterval(() => undefined, 1000);
      signal?.addEventListener('abort', () => {
        clearInterval(alive);
        reject(signal.reason);
      });
    });

  test('fails with TIMEOUT', async () => {
    const client = new AsaasClient('key', {
      fetch: never,
      timeout: 20,
      maxRetries: 0,
    });
    await expect(client.finance.balance()).rejects.toMatchObject({
      code: 'TIMEOUT',
      status: undefined,
    });
  });

  test('is 60 seconds by default and 0 turns it off', async () => {
    const timeout = jest.spyOn(AbortSignal, 'timeout');
    const byDefault = setup();
    byDefault.fetch.mockResolvedValue(json({}));
    await byDefault.client.finance.balance();
    expect(timeout).toHaveBeenCalledWith(60_000);

    timeout.mockClear();
    const disabled = setup({ timeout: 0 });
    disabled.fetch.mockResolvedValue(json({}));
    await disabled.client.finance.balance();
    expect(timeout).not.toHaveBeenCalled();
    timeout.mockRestore();
  });
});

describe('request', () => {
  test('sends the key, the user agent and only defined filters', async () => {
    const { client, fetch } = setup({ userAgent: 'my-app', sandbox: true });
    fetch.mockResolvedValue(json({ data: [] }));

    await client.payments.list({
      status: undefined,
      'dueDate[ge]': '2027-01-01',
      anticipated: false,
    });

    const [url, init] = fetch.mock.calls[0];
    expect(decodeURIComponent(url)).toBe(
      'https://api-sandbox.asaas.com/v3/payments' +
        '?dueDate[ge]=2027-01-01&anticipated=false',
    );
    const headers = new Headers(init.headers);
    expect(headers.get('access_token')).toBe('key');
    expect(headers.get('user-agent')).toBe('my-app');
    expect(init.body).toBeUndefined();
  });

  test('uses a global fetch replaced after the client was created', async () => {
    const client = new AsaasClient('key');
    const spy = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(json({ balance: 2 }));
    await expect(client.finance.balance()).resolves.toEqual({ balance: 2 });
    spy.mockRestore();
  });

  test('drops invalid items from error responses', async () => {
    const { client, fetch } = setup();
    fetch.mockResolvedValue(
      json(
        { errors: [null, 'oops', {}, { code: 'x', description: 'y' }] },
        { status: 400 },
      ),
    );

    await expect(client.finance.balance()).rejects.toMatchObject({
      errors: [{ code: 'x', description: 'y' }],
    });
  });
});

describe('ids in the URL', () => {
  test.each([
    ['../customers/1', '..%2Fcustomers%2F1'],
    ['1/refund', '1%2Frefund'],
    ['1?a=b#c', '1%3Fa%3Db%23c'],
    ['pay_080225913252', 'pay_080225913252'],
  ])('%s stays inside its own resource', async (id, encoded) => {
    const { client, fetch } = setup();
    fetch.mockResolvedValue(json({ id: 'ok' }));

    await client.payments.delete(id);

    const { pathname, search } = new URL(fetch.mock.calls[0][0]);
    expect(pathname + search).toBe(`/v3/payments/${encoded}`);
  });

  test.each(['', '.', '..', undefined as unknown as string])(
    'rejects %p without calling the API',
    async (id) => {
      const { client, fetch } = setup();

      await expect(client.payments.delete(id)).rejects.toThrow(TypeError);
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  test.each(['', '..'])(
    'rejects %p asynchronously in requestList for await and for-await',
    async (id) => {
      const { client, fetch } = setup();
      const list = client.installments.getPayments(id);

      await expect(list).rejects.toThrow(TypeError);
      await expect(
        (async () => {
          for await (const item of list) return item;
          return undefined;
        })(),
      ).rejects.toThrow(TypeError);
      expect(fetch).not.toHaveBeenCalled();
    },
  );
});

describe('pagination', () => {
  /** Listagem de `total` itens numerados, como a API responderia. */
  const serve = (fetch: Fetch, total: number, extra: object = {}) =>
    fetch.mockImplementation(async (url) => {
      const query = new URL(url).searchParams;
      const offset = Number(query.get('offset') ?? 0);
      const limit = Number(query.get('limit') ?? 10);
      const data = Array.from({ length: total }, (_, id) => ({ id })).slice(
        offset,
        offset + limit,
      );
      const hasMore = offset + limit < total;
      return json({
        hasMore,
        totalCount: total,
        limit,
        offset,
        data,
        ...extra,
      });
    });

  const collect = async (items: AsyncIterable<{ id: unknown }>) => {
    const ids: unknown[] = [];
    for await (const { id } of items) ids.push(id);
    return ids;
  };
  const range = (start: number, end: number) =>
    Array.from({ length: end - start }, (_, index) => start + index);

  test('await still gives a single page', async () => {
    const { client, fetch } = setup();
    serve(fetch, 25);
    const page = await client.customers.list({ limit: 10 });
    expect(page).toMatchObject({ hasMore: true, totalCount: 25, offset: 0 });
    expect(page.data).toHaveLength(10);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test('for await goes through every page, keeping the filters', async () => {
    const { client, fetch } = setup();
    serve(fetch, 25);
    const customers = client.customers.list({ limit: 10, name: 'Ana' });
    await expect(collect(customers)).resolves.toEqual(range(0, 25));
    expect(fetch.mock.calls.map(([url]) => new URL(url).search)).toEqual([
      '?limit=10&name=Ana',
      '?limit=10&name=Ana&offset=10',
      '?limit=10&name=Ana&offset=20',
    ]);
  });

  test('starts from the given offset', async () => {
    const { client, fetch } = setup();
    serve(fetch, 25);
    await expect(
      collect(client.customers.list({ offset: 12 })),
    ).resolves.toEqual(range(12, 25));
  });

  test('stops fetching when the loop stops', async () => {
    const { client, fetch } = setup();
    serve(fetch, 100);
    for await (const customer of client.customers.list()) {
      if (Number(customer.id) === 3) break;
    }
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test('works without hasMore, which some lists do not document', async () => {
    const { client, fetch } = setup();
    serve(fetch, 25, { hasMore: undefined });
    await expect(collect(client.customers.list())).resolves.toEqual(
      range(0, 25),
    );
  });

  test('fails instead of looping when the offset is ignored', async () => {
    const { client, fetch } = setup();
    serve(fetch, 100, { offset: 0 });
    await expect(collect(client.customers.list())).rejects.toMatchObject({
      code: 'INVALID_PAGINATION',
    });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test('a failure in the first page reaches the loop', async () => {
    const { client, fetch } = setup();
    fetch.mockResolvedValue(json({ errors: [] }, { status: 401 }));
    await expect(collect(client.customers.list())).rejects.toMatchObject({
      status: 401,
    });
  });
});
