import { randomUUID } from 'node:crypto'
import { Env } from '../environment.js'
import { productsDb } from './databases.js'

if (Env.CLICKMAX_ENV !== 'test') {
  throw new Error('This file can only be executed in test context')
}

export async function createFakeOffers(ownerId: string, projectId: string, amount = 5) {
  const offers = []

  // Isso não pode ser um Promise.all pois cada offer precisa
  // ter um intervalo de inserção diferente para os orderBy
  // funcionar corretamente
  for (let i = 0; i < amount; i++) {
    const { productId } = await productsDb
      .insertInto('Products')
      .values({ name: `product-name-${Math.random()}`, ownerId, projectId })
      .returning('id as productId')
      .executeTakeFirstOrThrow()

    const offer = await productsDb
      .insertInto('Offers')
      .values({
        ownerId,
        productId,
        currency: 'BRL',
        hash: randomUUID(),
        name: `offer-name-${Math.random()}`,
        description: `offer-description-${Math.random()}`,
        originalPrice: 9700,
        type: 'software',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    offers.push(offer)
  }

  return offers
}
