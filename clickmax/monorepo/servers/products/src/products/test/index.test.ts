import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { OfferSchema, ProductSchema, ProductType } from '@clickmax/models/products'
import bcrypt from 'bcrypt'
import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { apiDb, db, productsDb } from '../../util/test/databases.js'
import { incompleteReason, s3 } from '../../util/test/mocks.js'

test('List products', async () => {
  const services = createServices(db, productsDb, apiDb, undefined, undefined, s3)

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
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
  ]
  await productsDb.insertInto('Offers').values(offersPayload).execute()

  const products = await services.product.getProducts({ ownerId, projectId })

  expect(products).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        id: productsPayload[0]!.id,
        name: productsPayload[0]!.name,
        productType: productsPayload[0]!.type,
        offers: expect.arrayContaining([
          expect.objectContaining({
            id: offersPayload[0]!.id,
            name: offersPayload[0]!.name,
            isMain: offersPayload[0]!.isMain,
            hash: offersPayload[0]!.hash,
            externalUrl: offersPayload[0]!.externalUrl || null,
            internalUrl: !offersPayload[0]!.externalUrl ? expect.any(String) : undefined,
            currency: offersPayload[0]!.currency,
            originalPrice: offersPayload[0]!.originalPrice,
            newPrice: offersPayload[0]!.newPrice || null,
            type: offersPayload[0]!.type,
            description: offersPayload[0]!.description || null,
            createdAt: expect.anything(),
            status: offersPayload[0]!.status,
            isRecurrent: offersPayload[0]!.isRecurrent,
            requiredAddress: offersPayload[0]!.requiredAddress,
            recurrentInterval: offersPayload[0]!.isRecurrent
              ? offersPayload[0]!.paymentMethods?.recurrence?.interval
              : undefined,
            thumbnail: expect.any(String),
            incompleteReason: incompleteReason({
              type: offersPayload[0]!.type,
              description: offersPayload[0]!.description,
              supportEmail: offersPayload[0]!.supportEmail,
              externalUrl: offersPayload[0]!.externalUrl,
              deliverables: [],
            }),
          }),
        ]),
      }),
    ]),
  )
})

test('Create product external', async () => {
  const services = createServices(db, productsDb, apiDb, undefined, undefined, s3)

  const projectId = randomUUID()

  const password = 'password'
  const userPayload = mockSchema(UsersSchema, {
    password: await bcrypt.hash(password, 10),
  })
  await apiDb.insertInto('Users').values(userPayload).execute()

  const ownerId = userPayload.id

  const offersPayload = mockSchema(OfferSchema, {
    offerSupportEmailId: null,
  })

  const productResponse = await services.product.createProduct({
    ownerId,
    projectId,
    productType: ProductType.external,
    name: offersPayload.name,
    currency: offersPayload.currency,
    originalPrice: offersPayload.originalPrice,
    type: offersPayload.type,
    externalUrl: offersPayload.externalUrl || null,
    newPrice: offersPayload.newPrice || null,
    description: offersPayload.description || null,
    language: offersPayload.language || null,
    country: offersPayload.country || null,
    limitToRefund: offersPayload.limitToRefund || null,
    paymentConfig: undefined,
  })

  const product = await productsDb
    .selectFrom('Products')
    .select(['name'])
    .where('id', '=', productResponse.product.id)
    .where('ownerId', '=', ownerId)
    .where('projectId', '=', projectId)
    .executeTakeFirstOrThrow()

  expect(product).toStrictEqual({
    name: offersPayload.name,
  })

  const offer = await productsDb
    .selectFrom('Offers')
    .select([
      'name',
      'isMain',
      'externalUrl',
      'currency',
      'originalPrice',
      'newPrice',
      'type',
      'description',
      'language',
      'country',
      'limitToRefund',
      'supportEmail',
    ])
    .where('id', '=', productResponse.offer.id)
    .where('ownerId', '=', ownerId)
    .where('productId', '=', productResponse.product.id)
    .executeTakeFirstOrThrow()

  expect(offer).toStrictEqual({
    name: offersPayload.name,
    isMain: true,
    externalUrl: offersPayload.externalUrl || null,
    currency: offersPayload.currency,
    originalPrice: offersPayload.originalPrice,
    newPrice: offersPayload.newPrice || null,
    type: offersPayload.type,
    description: offersPayload.description || null,
    language: offersPayload.language || 'pt',
    country: offersPayload.country || 'BR',
    limitToRefund: offersPayload.limitToRefund || 7,
    supportEmail: userPayload.email,
  })
})

test('Create product internal', async () => {
  const services = createServices(db, productsDb, apiDb, undefined, undefined, s3)

  const password = 'password'
  const userPayload = mockSchema(UsersSchema, {
    password: await bcrypt.hash(password, 10),
  })
  await apiDb.insertInto('Users').values(userPayload).execute()

  const ownerId = userPayload.id

  const projectId = randomUUID()

  const offersPayload = mockSchema(OfferSchema, {
    offerSupportEmailId: null,
  })

  const productResponse = await services.product.createProduct({
    ownerId,
    projectId,
    productType: ProductType.internal,
    name: offersPayload.name,
    currency: offersPayload.currency,
    originalPrice: offersPayload.originalPrice,
    type: offersPayload.type,
    externalUrl: offersPayload.externalUrl || null,
    newPrice: offersPayload.newPrice || null,
    description: offersPayload.description || null,
    language: offersPayload.language || null,
    country: offersPayload.country || null,
    limitToRefund: offersPayload.limitToRefund || null,
    paymentConfig: offersPayload.paymentMethods || null,
  })

  const product = await productsDb
    .selectFrom('Products')
    .select(['name'])
    .where('id', '=', productResponse.product.id)
    .where('ownerId', '=', ownerId)
    .where('projectId', '=', projectId)
    .executeTakeFirstOrThrow()

  expect(product).toStrictEqual({
    name: offersPayload.name,
  })

  const offer = await productsDb
    .selectFrom('Offers')
    .select([
      'name',
      'isMain',
      'externalUrl',
      'currency',
      'originalPrice',
      'newPrice',
      'type',
      'description',
      'language',
      'country',
      'limitToRefund',
      'supportEmail',
    ])
    .where('id', '=', productResponse.offer.id)
    .where('ownerId', '=', ownerId)
    .where('productId', '=', productResponse.product.id)
    .executeTakeFirstOrThrow()

  expect(offer).toStrictEqual({
    name: offersPayload.name,
    isMain: true,
    externalUrl: offersPayload.externalUrl || null,
    currency: offersPayload.currency,
    originalPrice: offersPayload.originalPrice,
    newPrice: offersPayload.newPrice || null,
    type: offersPayload.type,
    description: offersPayload.description || null,
    language: offersPayload.language || 'pt',
    country: offersPayload.country || 'BR',
    limitToRefund: offersPayload.limitToRefund || 7,
    supportEmail: userPayload.email,
  })
})

test('Get product', async () => {
  const services = createServices(db, productsDb, apiDb, undefined, undefined, s3)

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
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
  ]
  await productsDb.insertInto('Offers').values(offersPayload).execute()

  const product = await services.product.getProduct({ ownerId, id: productsPayload[1]!.id })

  expect(product).toStrictEqual({
    id: productsPayload[1]!.id,
    name: productsPayload[1]!.name,
    productType: productsPayload[1]!.type,
    offers: [
      {
        id: offersPayload[2]!.id,
        name: offersPayload[2]!.name,
        isMain: offersPayload[2]!.isMain,
        externalUrl: offersPayload[2]!.externalUrl || null,
        internalUrl: !offersPayload[2]!.externalUrl ? expect.any(String) : undefined,
        hash: offersPayload[2]!.hash,
        currency: offersPayload[2]!.currency,
        originalPrice: offersPayload[2]!.originalPrice,
        newPrice: offersPayload[2]!.newPrice || null,
        type: offersPayload[2]!.type,
        thumbnail: expect.any(String),
        status: offersPayload[2]!.status,
        description: offersPayload[2]!.description || null,
        supportEmail: offersPayload[2]!.supportEmail || null,
        membershipData: {
          url: undefined,
        },
        deliverables: [],
        incompleteReason: incompleteReason({
          type: offersPayload[2]!.type,
          description: offersPayload[2]!.description,
          supportEmail: offersPayload[2]!.supportEmail,
          externalUrl: offersPayload[2]!.externalUrl,
          deliverables: [],
        }),
      },
    ],
  })
})

test('Delete product', async () => {
  const services = createServices(db, productsDb, apiDb, undefined, undefined, s3)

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
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
  ]
  await productsDb.insertInto('Offers').values(offersPayload).execute()

  await services.product.deleteProduct({ ownerId, id: productsPayload[1]!.id })

  const product = await productsDb
    .selectFrom('Products')
    .select(['deletedAt'])
    .where('id', '=', productsPayload[1]!.id)
    .executeTakeFirst()

  expect(product?.deletedAt).not.toBeNull()
})
