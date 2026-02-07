import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { DeliverableSchema, OfferSchema, ProductSchema } from '@clickmax/models/products'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { createServices } from '../../services.js'
import { Env } from '../../util/environment.js'
import { apiDb, productsDb } from '../../util/tests/databases.js'

async function createOffers() {
  const projectId = randomUUID()

  const userPayload = mockSchema(UsersSchema, {
    password: '1234',
    admin: true,
  })

  const user = await apiDb
    .insertInto('Users')
    .values(userPayload)
    .returningAll()
    .executeTakeFirstOrThrow()

  const productsPayload = [
    mockSchema(ProductSchema, {
      ownerId: user.id,
      projectId,
      deletedAt: null,
    }),
    mockSchema(ProductSchema, {
      ownerId: user.id,
      projectId,
      deletedAt: null,
    }),
    mockSchema(ProductSchema, {
      ownerId: user.id,
      projectId,
      deletedAt: null,
    }),
    mockSchema(ProductSchema, {
      ownerId: user.id,
      projectId,
      deletedAt: null,
    }),
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId: user.id,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      externalUrl: 'http://example.com',
      status: 'pending',
      pendingModeration: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId: user.id,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      status: 'pending',
      externalUrl: null,
      membershipData: JSON.stringify({}),
      pendingModeration: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId: user.id,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      externalUrl: 'http://example.com',
      status: 'refused',
      pendingModeration: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId: user.id,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      externalUrl: 'http://example.com',
      status: 'refused',
      pendingModeration: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId: user.id,
      productId: productsPayload[2]!.id,
      deletedAt: null,
      externalUrl: 'http://example.com',
      status: 'blocked',
      pendingModeration: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId: user.id,
      productId: productsPayload[2]!.id,
      deletedAt: null,
      externalUrl: 'http://example.com',
      status: 'blocked',
      pendingModeration: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId: user.id,
      productId: productsPayload[3]!.id,
      deletedAt: null,
      externalUrl: 'http://example.com',
      status: 'approved',
      pendingModeration: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId: user.id,
      productId: productsPayload[3]!.id,
      deletedAt: null,
      externalUrl: null,
      status: 'approved',
      pendingModeration: false,
      offerSupportEmailId: null,
    }),
  ]

  await productsDb.insertInto('Offers').values(offersPayload).execute()

  return {
    ownerId: user.id,
    products: productsPayload,
    offers: offersPayload,
    user,
  }
}

async function createDeliverables(ownerId: string, offerId: string) {
  const deliverablePayload = [
    mockSchema(DeliverableSchema, { ownerId, deletedAt: null }),
    mockSchema(DeliverableSchema, { ownerId, deletedAt: null }),
  ]
  await productsDb.insertInto('Deliverables').values(deliverablePayload).execute()

  const offerDeliverablePayload = [
    { offerId, deliverablesId: deliverablePayload[0]!.id },
    { offerId, deliverablesId: deliverablePayload[1]!.id },
  ]
  await productsDb.insertInto('OfferDeliverables').values(offerDeliverablePayload).execute()

  return { deliverables: deliverablePayload }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2024-03-15T00:00:00Z')) // Define uma data fixa para todos os testes
})

afterEach(() => {
  vi.useRealTimers()
})

test('Aggregators', async () => {
  const services = createServices(apiDb, productsDb)

  const { ownerId, offers } = await createOffers()

  await createDeliverables(ownerId, offers[0]!.id)
  await createDeliverables(ownerId, offers[1]!.id)
  await createDeliverables(ownerId, offers[2]!.id)
  await createDeliverables(ownerId, offers[3]!.id)
  await createDeliverables(ownerId, offers[4]!.id)
  await createDeliverables(ownerId, offers[5]!.id)
  await createDeliverables(ownerId, offers[6]!.id)

  const aggregators = await services.products.aggregators(undefined, ownerId)

  expect(aggregators).toStrictEqual({
    pending: '2',
    refused: '2',
    blocked: '2',
    approved: '2',
    incomplete: 0,
    archived: 0,
    pendingModeration: 0,
  })
})

test('List products', async () => {
  const services = createServices(apiDb, productsDb)

  const { ownerId, offers } = await createOffers()
  await createDeliverables(ownerId, offers[0]!.id)
  await createDeliverables(ownerId, offers[1]!.id)
  await createDeliverables(ownerId, offers[2]!.id)

  const products = await services.products.getProducts(
    {
      status: ['approved', 'refused', 'blocked', 'pending'],
      page: 1,
      perPage: 3,
    },
    ownerId,
  )

  expect(products?.meta).toStrictEqual({
    countItens: 8,
    countPages: 3,
    perPage: 3,
  })

  expect(products?.data).toHaveLength(3)
  expect(products?.data[0]).toHaveProperty('product')
  expect(products?.data[0]).toHaveProperty('createdAt')
  expect(products?.data[0]).toHaveProperty('owner')
  expect(products?.data[0]).toHaveProperty('price')
  expect(products?.data[0]).toHaveProperty('status')
})

test('List products without owner', async () => {
  const services = createServices(apiDb, productsDb)

  const { ownerId, offers } = await createOffers()
  await createDeliverables(ownerId, offers[0]!.id)

  const productsPayload = await productsDb
    .insertInto('Products')
    .values(mockSchema(ProductSchema, { deletedAt: null }))
    .returningAll()
    .execute()

  await productsDb
    .insertInto('Offers')
    .values(
      mockSchema(OfferSchema, {
        ownerId: randomUUID(),
        productId: productsPayload[0]!.id,
        deletedAt: null,
        status: 'pending',
        offerSupportEmailId: null,
      }),
    )
    .execute()

  const products = await services.products.getProducts({
    status: ['approved', 'refused', 'blocked', 'pending'],
    page: 1,
    perPage: 10,
  })

  expect(products?.data[0]).toHaveProperty('product')
  expect(products?.data[0]).toHaveProperty('createdAt')
  expect(products?.data[0]).toHaveProperty('owner')
  expect(products?.data[0]).toHaveProperty('price')
  expect(products?.data[0]).toHaveProperty('status')
})

test('List products empty', async () => {
  const services = createServices(apiDb, productsDb)

  const products = await services.products.getProducts(
    {
      status: ['approved', 'refused', 'blocked', 'pending'],
      page: 1,
      perPage: 2,
    },
    randomUUID(),
  )

  expect(products?.meta).toStrictEqual({
    countItens: 0,
    countPages: 0,
    perPage: 2,
  })
  expect(products?.data).toHaveLength(0)
})

test('Get product', async () => {
  const services = createServices(apiDb, productsDb)

  const { ownerId, offers, user } = await createOffers()
  const { deliverables } = await createDeliverables(ownerId, offers[0]!.id)

  const product = await services.products.getProduct(offers[0]!.id)

  expect(product).toStrictEqual({
    ownerId: offers[0]!.ownerId,
    name: offers[0]!.name,
    supportEmail: offers[0]!.supportEmail || null,
    type: offers[0]!.type,
    originalPrice: offers[0]!.originalPrice,
    newPrice: offers[0]!.newPrice || null,
    externalUrl: offers[0]!.externalUrl || null,
    internalUrl: !offers[0]!.externalUrl
      ? `${Env.VITE_PAYMENTS_BASE_URL}/${offers[0]!.hash}`
      : undefined,
    hash: offers[0]!.hash,
    description: offers[0]!.description || null,
    refusedReason: offers[0]!.refusedReason || null,
    deliverables: !offers[0]!.externalUrl
      ? deliverables.map((d) => ({
          title: d.title,
          description: d.description,
          type: d.type,
          size: d.size,
          url: d.url,
          createdAt: expect.any(Date),
        }))
      : [],
    owner: `${user?.firstName} ${user?.lastName}`,
    aggregators: {
      pending: '2',
      refused: '2',
      blocked: '2',
      approved: '2',
      incomplete: 0,
      archived: 0,
      pendingModeration: 0,
    },
  })
})

test('Get product throw error when not exists', async () => {
  const services = createServices(apiDb, productsDb)

  const get = async () => await services.products.getProduct(randomUUID())

  await expect(get()).rejects.toThrow('no result')
})

test('Update product: refused', async () => {
  const services = createServices(apiDb, productsDb)

  const { offers } = await createOffers()

  await services.products.updateProduct(
    offers[0]!.id,
    {
      status: 'refused',
      refusedReason: ['test', 'test2'],
      internalNotes: 'test internal notes',
    },
    randomUUID(),
    null,
  )

  const offer = await productsDb
    .selectFrom('Offers')
    .select(['status', 'refusedReason', 'internalNotes'])
    .where('id', '=', offers[0]!.id)
    .executeTakeFirstOrThrow()

  expect(offer.status).toBe('refused')
  expect(offer.refusedReason).toBe('test, test2')
  expect(offer.internalNotes).toBe('test internal notes')
})

test('Update product: blocked', async () => {
  const services = createServices(apiDb, productsDb)

  const { offers } = await createOffers()

  await services.products.updateProduct(
    offers[0]!.id,
    {
      status: 'blocked',
      refusedReason: ['test'],
      internalNotes: 'test internal notes',
    },
    randomUUID(),
    null,
  )

  const offer = await productsDb
    .selectFrom('Offers')
    .select(['status', 'refusedReason', 'internalNotes'])
    .where('id', '=', offers[0]!.id)
    .executeTakeFirstOrThrow()

  expect(offer.status).toBe('blocked')
  expect(offer.refusedReason).toBe('test')
  expect(offer.internalNotes).toBe('test internal notes')
})

test('Update product throw error when product not exists', async () => {
  const services = createServices(apiDb, productsDb)

  const update = async () =>
    await services.products.updateProduct(
      randomUUID(),
      { status: 'approved', refusedReason: ['test'] },
      randomUUID(),
      null,
    )

  await expect(update()).rejects.toThrow('no result')
})

test('Should return correct filter for "today"', () => {
  const services = createServices(apiDb, productsDb)
  const result = services.products.dateFilter('today')

  expect(result.createdAt.$gte).toEqual(new Date('2024-03-15T00:00:00Z'))
  expect(result.createdAt.$lt).toEqual(new Date('2024-03-16T00:00:00Z'))
})

test('Should return correct filter for "last15Days"', () => {
  const services = createServices(apiDb, productsDb)
  const result = services.products.dateFilter('last15Days')

  expect(result.createdAt.$gte).toEqual(new Date('2024-02-29T00:00:00Z'))
  expect(result.createdAt.$lt).toEqual(new Date('2024-03-15T00:00:00Z'))
})

test('Should return correct filter for "last30Days"', () => {
  const services = createServices(apiDb, productsDb)
  const result = services.products.dateFilter('last30Days')

  expect(result.createdAt.$gte).toEqual(new Date('2024-02-14T00:00:00Z'))
  expect(result.createdAt.$lt).toEqual(new Date('2024-03-15T00:00:00Z'))
})

test('Should return correct filter for "lastYear"', () => {
  const services = createServices(apiDb, productsDb)
  const result = services.products.dateFilter('lastYear')

  expect(result.createdAt.$gte).toEqual(new Date('2023-01-01T00:00:00Z'))
  expect(result.createdAt.$lt).toEqual(new Date('2024-03-15T00:00:00Z'))
})

test('Should throw badRequest error for invalid date filter', () => {
  const services = createServices(apiDb, productsDb)

  expect(() => services.products.dateFilter('invalidFilter' as any)).toThrow(
    'Invalid date filter: invalidFilter',
  )
})

test('Should handle undefined date filter', () => {
  const services = createServices(apiDb, productsDb)
  expect(() => services.products.dateFilter(undefined)).toThrow('Invalid date filter: undefined')
})
