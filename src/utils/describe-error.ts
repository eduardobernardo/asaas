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
  config?: { method?: unknown; url?: unknown };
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
  if (typeof config?.method === 'string' && config.method.length > 0) {
    description.method = config.method.toUpperCase();
  }
  const url = typeof config?.url === 'string' ? config.url.split('?')[0] : '';
  if (url) description.url = url;
  if (response?.status) description.status = response.status;

  const errors = response?.data?.errors;
  if (Array.isArray(errors)) {
    const sanitized: { code?: string; description?: string }[] = [];
    for (const item of errors) {
      if (typeof item !== 'object' || item === null) continue;
      const { code: errCode, description: errDescription } = item as {
        code?: string;
        description?: string;
      };
      if (errCode !== undefined || errDescription !== undefined) {
        sanitized.push({ code: errCode, description: errDescription });
      }
    }
    description.errors = sanitized;
  }

  return description;
}
