import type { OrderByDirection } from 'kysely'
import type { Offers, OffersOrderBy, ProductsKyselyDb } from '../index.js'

/**
 * Retorna uma lista de ofertas filtradas pelo nome
 */
export async function getOfferIdsByName(
  productsDb: ProductsKyselyDb,
  ownerId: string,
  offerName: string,
  isRecurrent?: boolean,
) {
  return await productsDb
    .selectFrom('Offers')
    .select(['id'])
    .where('name', 'ilike', `%${offerName}%`)
    .where('ownerId', '=', ownerId)
    .$if(isRecurrent !== undefined, (qb) => qb.where('isRecurrent', '=', isRecurrent!))
    .execute()
}

/**
 * Retorna uma query de order by dinâmica para offers
 */
export function resolveOrderByExpression(
  orderBy?: OffersOrderBy,
): `${keyof Offers & string} ${OrderByDirection}`[] {
  if (!orderBy) {
    return ['updatedAt desc']
  }

  const expression: `${keyof Offers & string} ${OrderByDirection}`[] = []
  for (const [key, direction] of Object.entries(orderBy)) {
    expression.push(`${key as keyof Offers} ${direction}`)
  }
  return expression
}
