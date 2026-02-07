import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { DeliverableSchema, OfferSchema, ProductSchema } from '@clickmax/models/products'
import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { db, productsDb } from '../../util/test/databases.js'

test('List deliverables', async () => {
  const services = createServices(db, productsDb)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const productsPayload = [
    mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
    mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      offerSupportEmailId: null,
    }),
  ]
  await productsDb.insertInto('Offers').values(offersPayload).execute()

  const deliverablePayload = [
    mockSchema(DeliverableSchema, { ownerId, deletedAt: null }),
    mockSchema(DeliverableSchema, { ownerId, deletedAt: null }),
  ]
  await productsDb.insertInto('Deliverables').values(deliverablePayload).execute()

  const offerDeliverablePayload = [
    { offerId: offersPayload[0]!.id, deliverablesId: deliverablePayload[0]!.id },
    { offerId: offersPayload[0]!.id, deliverablesId: deliverablePayload[1]!.id },
  ]
  await productsDb.insertInto('OfferDeliverables').values(offerDeliverablePayload).execute()

  const deliverables = await services.deliverable.getDeliverables(ownerId, offersPayload[0]!.id)

  expect(deliverables).toStrictEqual([
    {
      id: deliverablePayload[1]!.id,
      url: deliverablePayload[1]!.url || null,
      title: deliverablePayload[1]!.title || null,
      description: deliverablePayload[1]!.description || null,
      type: deliverablePayload[1]!.type || null,
      size: deliverablePayload[1]!.size || null,
      createdAt: expect.any(Date),
      category: deliverablePayload[1]!.category,
      links: deliverablePayload[1]!.links || null,
      event: deliverablePayload[1]!.event || null,
      email: deliverablePayload[1]!.email || null,
      membership: deliverablePayload[1]!.membership || null,
    },
    {
      id: deliverablePayload[0]!.id,
      url: deliverablePayload[0]!.url || null,
      title: deliverablePayload[0]!.title || null,
      description: deliverablePayload[0]!.description || null,
      type: deliverablePayload[0]!.type || null,
      size: deliverablePayload[0]!.size || null,
      createdAt: expect.any(Date),
      category: deliverablePayload[0]!.category,
      links: deliverablePayload[0]!.links || null,
      event: deliverablePayload[0]!.event || null,
      email: deliverablePayload[0]!.email || null,
      membership: deliverablePayload[0]!.membership || null,
    },
  ])
})

test('Create deliverable', async () => {
  const services = createServices(db, productsDb)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const productsPayload = [
    mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
    mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      offerSupportEmailId: null,
    }),
  ]
  await productsDb.insertInto('Offers').values(offersPayload).execute()

  const deliverablePayload = mockSchema(DeliverableSchema, { ownerId })

  const deliverableResponse = await services.deliverable.createDeliverable({
    offerId: offersPayload[0]!.id,
    ...deliverablePayload,
  })

  const deliverable = await productsDb
    .selectFrom('Deliverables')
    .select(['id', 'url', 'title', 'description', 'type', 'size', 'createdAt'])
    .where('id', '=', deliverableResponse.id)
    .where('ownerId', '=', ownerId)
    .executeTakeFirstOrThrow()

  expect(deliverable).toStrictEqual({
    id: deliverablePayload.id || null,
    url: deliverablePayload.url || null,
    title: deliverablePayload.title || null,
    description: deliverablePayload.description || null,
    type: deliverablePayload.type || null,
    size: deliverablePayload.size || null,
    createdAt: expect.any(Date),
  })

  const offerDeliverable = await productsDb
    .selectFrom('OfferDeliverables')
    .select(['offerId', 'deliverablesId'])
    .where('offerId', '=', offersPayload[0]!.id)
    .where('deliverablesId', '=', deliverableResponse.id)
    .executeTakeFirstOrThrow()

  expect(offerDeliverable).toBeDefined()
})

test('Delete deliverable', async () => {
  const services = createServices(db, productsDb)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const productsPayload = [
    mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
    mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      offerSupportEmailId: null,
    }),
  ]
  await productsDb.insertInto('Offers').values(offersPayload).execute()

  const deliverablePayload = [
    mockSchema(DeliverableSchema, { ownerId, deletedAt: null }),
    mockSchema(DeliverableSchema, { ownerId, deletedAt: null }),
  ]
  await productsDb.insertInto('Deliverables').values(deliverablePayload).execute()

  const offerDeliverablePayload = [
    { offerId: offersPayload[0]!.id, deliverablesId: deliverablePayload[0]!.id },
    { offerId: offersPayload[0]!.id, deliverablesId: deliverablePayload[1]!.id },
  ]
  await productsDb.insertInto('OfferDeliverables').values(offerDeliverablePayload).execute()

  await services.deliverable.deleteDeliverable({ ownerId, id: deliverablePayload[1]!.id })

  const deliverable = await productsDb
    .selectFrom('Offers')
    .select(['deletedAt'])
    .where('id', '=', deliverablePayload[1]!.id)
    .executeTakeFirst()

  expect(deliverable?.deletedAt).not.toBeNull()
})
