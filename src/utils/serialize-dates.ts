/**
 * Campos que a API recebe como data e hora (`YYYY-MM-DD HH:mm:ss`, sem offset).
 * Um `Date` é rejeitado para não deslocar o horário por diferença de fuso.
 */
const DATE_TIME_FIELDS = ['expirationDate'];

/**
 * Formata um `Date` como `YYYY-MM-DD` usando o dia em UTC, e não o do fuso do
 * servidor. Assim `new Date('2027-01-01')` é sempre 2027-01-01, e a meia-noite
 * local no Brasil (`new Date(2027, 0, 1)`) também cai no mesmo dia.
 */
export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function shouldPreserve(data: object): boolean {
  return (
    typeof (data as { toJSON?: unknown }).toJSON === 'function' ||
    ArrayBuffer.isView(data) ||
    data instanceof ArrayBuffer ||
    (typeof FormData !== 'undefined' && data instanceof FormData) ||
    (typeof URLSearchParams !== 'undefined' &&
      data instanceof URLSearchParams) ||
    (typeof Blob !== 'undefined' && data instanceof Blob)
  );
}

/**
 * Troca cada `Date` do corpo da requisição por `YYYY-MM-DD` (dia em UTC).
 * Rejeita `Date` nos campos de data e hora (`DATE_TIME_FIELDS`).
 */
export function serializeDates(data: unknown): unknown {
  if (data instanceof Date) return formatDate(data);
  if (Array.isArray(data)) return data.map(serializeDates);
  if (!data || typeof data !== 'object' || shouldPreserve(data)) return data;

  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => {
      if (value instanceof Date && DATE_TIME_FIELDS.includes(key)) {
        throw new TypeError(
          `${key} expects a YYYY-MM-DD HH:mm:ss string, not a Date`,
        );
      }
      return [key, serializeDates(value)];
    }),
  );
}
