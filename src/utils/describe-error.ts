export interface IErrorDescription {
  message: string;
  code?: string;
  method?: string;
  url?: string;
  status?: number;
  errors?: { code?: string; description?: string }[];
}

interface IRequestErrorLike {
  message?: unknown;
  code?: string;
  config?: { method?: string; url?: string };
  response?: { status?: number; data?: { errors?: unknown } };
}

/**
 * Extrai de um erro apenas o que é seguro registrar em log. É uma lista de
 * campos permitidos: headers, params e corpo da requisição ficam de fora.
 */
export function describeError(error: unknown): IErrorDescription {
  if (typeof error !== 'object' || error === null) {
    return { message: String(error) };
  }

  const { message, code, config, response } = error as IRequestErrorLike;
  const description: IErrorDescription = { message: String(message ?? error) };

  if (code) description.code = code;
  if (config?.method) description.method = config.method.toUpperCase();
  if (config?.url) description.url = config.url;
  if (response?.status) description.status = response.status;

  const errors = response?.data?.errors;
  if (Array.isArray(errors)) {
    description.errors = errors.map((item) => ({
      code: item?.code,
      description: item?.description,
    }));
  }

  return description;
}
