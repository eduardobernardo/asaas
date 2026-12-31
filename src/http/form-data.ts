import { IAsaasFile } from '../types/InputTypes';
import { formatDate } from '../utils/serialize-dates';

const isFile = (value: unknown): value is IAsaasFile =>
  (value as IAsaasFile | null)?.content instanceof Uint8Array;

/** Monta um corpo `multipart/form-data`; listas repetem o nome do campo. */
export function toFormData(params: object = {}): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(params)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item === undefined || item === null) continue;
      if (isFile(item)) {
        const blob = new Blob([item.content], { type: item.contentType });
        form.append(name, blob, item.fileName);
      } else {
        form.append(
          name,
          item instanceof Date ? formatDate(item) : String(item),
        );
      }
    }
  }
  return form;
}
