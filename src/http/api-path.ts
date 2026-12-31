/**
 * Monta o caminho de uma chamada codificando cada valor interpolado. Sem isso,
 * um id como `../customers/1` ou `1/refund` alcançaria outro recurso da API.
 */
export function apiPath(
  strings: TemplateStringsArray,
  ...values: string[]
): string {
  return strings.reduce(
    (path, text, index) => path + encodeSegment(values[index - 1]) + text,
  );
}

function encodeSegment(value: string): string {
  const segment = String(value ?? '');
  // `encodeURIComponent` não altera pontos, e a URL resolve `.` e `..`.
  if (segment === '' || segment === '.' || segment === '..') {
    throw new TypeError(
      'O id informado ao SDK do Asaas está vazio ou é inválido',
    );
  }
  return encodeURIComponent(segment);
}
