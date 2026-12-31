/** Campos que a API recebe como data e hora (`YYYY-MM-DD HH:mm:ss`). */
const DATE_TIME_FIELDS = ['expirationDate'];

/**
 * Formata um `Date` como `YYYY-MM-DD` usando o dia em UTC, e não o do fuso do
 * servidor. Assim `new Date('2027-01-01')` é sempre 2027-01-01, e a meia-noite
 * local no Brasil (`new Date(2027, 0, 1)`) também cai no mesmo dia.
 */
export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function formatDateTime(date: Date): string {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function shouldPreserve(data: object): boolean {
  return (
    ArrayBuffer.isView(data) ||
    data instanceof ArrayBuffer ||
    (typeof FormData !== 'undefined' && data instanceof FormData) ||
    (typeof URLSearchParams !== 'undefined' &&
      data instanceof URLSearchParams) ||
    (typeof Blob !== 'undefined' && data instanceof Blob)
  );
}

/**
 * Troca cada `Date` do corpo da requisição por `YYYY-MM-DD`, ou
 * `YYYY-MM-DD HH:mm:ss` para campos em `DATE_TIME_FIELDS`, tudo em UTC.
 */
export function serializeDates(data: unknown): unknown {
  if (data instanceof Date) return formatDate(data);
  if (Array.isArray(data)) return data.map(serializeDates);
  if (!data || typeof data !== 'object' || shouldPreserve(data)) return data;

  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      value instanceof Date && DATE_TIME_FIELDS.includes(key)
        ? formatDateTime(value)
        : serializeDates(value),
    ]),
  );
}
