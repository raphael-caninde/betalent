import { type Static, type TAny, type TProperties, type TSchema, Type } from '@sinclair/typebox'

/**
 * Esquema de validação para input de paginação.
 *
 * Use {@linkcode paginate} e {@linkcode PaginateOutputSchema} para criar um objeto que satisfaça este esquema.
 */
export function PaginateInputSchema<T extends TProperties>(other: T) {
  return Type.Object({
    page: Type.Number({ minimum: 1, default: 1 }),
    perPage: Type.Number({ minimum: 1, maximum: 2000, default: 10 }),
    ...other,
  })
}

/**
 * Esquema de input de paginação básico.
 */
export type BasicPaginateInputSchema = { page: number; perPage: number }

/**
 * Converte um objeto de paginação para limit e offset para SQL.
 */
export function paginateToLimitOffset(paginate: BasicPaginateInputSchema) {
  return { limit: paginate.perPage, offset: (paginate.page - 1) * paginate.perPage }
}

/**
 * Esquema de validação para output de paginação.
 *
 * Use {@linkcode paginate} e {@linkcode PaginateInputSchema} para criar um objeto que satisfaça este esquema.
 */
export function PaginateOutputSchema<T extends TSchema>(schema: T) {
  return Type.Object({
    data: Type.Array(schema),
    meta: Type.Object({
      countItens: Type.Number(),
      countPages: Type.Number(),
      perPage: Type.Number(),
    }),
  })
}

/**
 * Função para criar um esquema de output de paginação.
 *
 * Use {@linkcode PaginateOutputSchema} para criar um esquema que satisfaça este objeto.
 *
 * @param tableCount Número total de itens na tabela.
 * @param data Itens da página atual.
 * @param perPage Total de itens por página.
 */
export function paginate<T>(data: T[], tableCount: number, perPage: number) {
  return {
    data,
    meta: {
      countItens: +tableCount, // node-pg may use string as number
      countPages: data.length ? Math.ceil(tableCount / perPage) : 0,
      perPage,
    },
  } satisfies Static<ReturnType<typeof PaginateOutputSchema<TAny>>>
}
