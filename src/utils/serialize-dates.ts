/**
 * Campos que a API recebe como data e hora. O SDK os tipa como `string`
 * (`YYYY-MM-DD HH:mm:ss`): reduzi-los a uma data perderia o horário.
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

/** Troca cada `Date` do corpo da requisição por uma string `YYYY-MM-DD`. */
export function serializeDates(data: unknown): unknown {
  if (typeof data !== 'object' || data === null) return data;
  if (typeof FormData !== 'undefined' && data instanceof FormData) return data;

  return JSON.parse(
    JSON.stringify(data, function (this: Record<string, unknown>, key, value) {
      // `value` já passou por Date.toJSON; o original está em `this[key]`.
      const original = this[key];
      return original instanceof Date && !DATE_TIME_FIELDS.includes(key)
        ? formatDate(original)
        : value;
    }),
  );
}
