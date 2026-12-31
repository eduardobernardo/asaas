import { components, queries } from './generated/asaas-openapi';

/** Schemas da documentação da API, gerados a partir da spec. */
export type AsaasSchemas = components['schemas'];

/** Filtros aceitos por cada operação, por exemplo `'GET /payments'`. */
export type AsaasQueries = queries;

/**
 * A documentação não diz quais campos de uma resposta sempre vêm, e por isso
 * todos são gerados como opcionais. Este tipo marca os que sabemos que vêm.
 */
export type WithRequired<T, K extends keyof T> = Omit<T, K> & {
  [P in K]-?: T[P];
};

/** Resposta da API com `id` garantido. */
export type WithId<T extends { id?: string }> = WithRequired<T, 'id'>;

/** Campos que podem ser `null`, além dos que a documentação mostra assim. */
export type WithNullable<T, K extends keyof T> = Omit<T, K> & {
  [P in K]: T[P] | null;
};
