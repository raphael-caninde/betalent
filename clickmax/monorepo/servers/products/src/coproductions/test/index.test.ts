import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { SellerSchema } from '@clickmax/models/payments'
import { CoproductionSchema, OfferSchema, ProductSchema } from '@clickmax/models/products'
import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { apiDb, db, paymentsDb, productsDb } from '../../util/test/databases.js'

test('Create coproduction', async () => {
  const services = createServices(db, productsDb, apiDb, paymentsDb)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const coproductionOwnerPayload = mockSchema(UsersSchema, {
    email: `teste_${randomUUID()}@clickmax.io`,
  })
  await apiDb.insertInto('Users').values(coproductionOwnerPayload).execute()

  const sellerPayload = mockSchema(SellerSchema, {
    id: coproductionOwnerPayload.id,
  })
  await paymentsDb.insertInto('Sellers').values(sellerPayload).execute()

  const productPayload = mockSchema(ProductSchema, { ownerId, projectId })
  await productsDb.insertInto('Products').values(productPayload).execute()

  const offerPayload = mockSchema(OfferSchema, {
    ownerId,
    productId: productPayload.id,
    deletedAt: null,
    offerSupportEmailId: null,
  })
  await productsDb.insertInto('Offers').values(offerPayload).execute()

  const [coproductionId] = await services.coproduction.syncManyCoproduction(
    [
      {
        commission: 10,
        email: coproductionOwnerPayload.email,
      },
    ],
    offerPayload.id,
  )

  const coproduction = await productsDb
    .selectFrom('Coproductions')
    .selectAll()
    .where('id', '=', coproductionId!)
    .executeTakeFirst()

  expect(coproduction).toStrictEqual({
    id: coproductionId,
    email: coproductionOwnerPayload.email,
    offerId: offerPayload.id,
    ownerId: coproductionOwnerPayload.id,
    status: 'active',
    commission: 10,
    createdAt: expect.anything(),
    updatedAt: expect.anything(),
  })
})

test('Create coproduction throws user not found on second record', async () => {
  const services = createServices(db, productsDb, apiDb, paymentsDb)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const coproductionOwnerPayload = mockSchema(UsersSchema, {
    email: `teste_${randomUUID()}@clickmax.io`,
  })
  await apiDb.insertInto('Users').values(coproductionOwnerPayload).execute()

  const sellerPayload = mockSchema(SellerSchema, {
    id: coproductionOwnerPayload.id,
  })
  await paymentsDb.insertInto('Sellers').values(sellerPayload).execute()

  const productPayload = mockSchema(ProductSchema, { ownerId, projectId })
  await productsDb.insertInto('Products').values(productPayload).execute()

  const offerPayload = mockSchema(OfferSchema, {
    ownerId,
    productId: productPayload.id,
    deletedAt: null,
    offerSupportEmailId: null,
  })
  await productsDb.insertInto('Offers').values(offerPayload).execute()

  const email = `teste_${randomUUID()}@clickmax.io`

  const createManyCoproduction = async () =>
    await services.coproduction.syncManyCoproduction(
      [
        {
          commission: 10,
          email: coproductionOwnerPayload.email,
        },
        {
          commission: 10,
          email,
        },
      ],
      offerPayload.id,
    )

  await expect(createManyCoproduction()).rejects.toThrow(`User not found: "${email}"`)

  const coproduction = await productsDb
    .selectFrom('Coproductions')
    .selectAll()
    .where('email', '=', coproductionOwnerPayload.email)
    .executeTakeFirst()

  expect(coproduction).toBeUndefined()
})

test('Create coproduction and update user commission', async () => {
  const services = createServices(db, productsDb, apiDb, paymentsDb)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const coproductionOwnerPayload = mockSchema(UsersSchema, {
    email: `teste_${randomUUID()}@clickmax.io`,
  })
  await apiDb.insertInto('Users').values(coproductionOwnerPayload).execute()

  const sellerPayload = mockSchema(SellerSchema, {
    id: coproductionOwnerPayload.id,
  })
  await paymentsDb.insertInto('Sellers').values(sellerPayload).execute()

  const productPayload = mockSchema(ProductSchema, { ownerId, projectId })
  await productsDb.insertInto('Products').values(productPayload).execute()

  const offerPayload = mockSchema(OfferSchema, {
    ownerId,
    productId: productPayload.id,
    deletedAt: null,
    offerSupportEmailId: null,
  })
  await productsDb.insertInto('Offers').values(offerPayload).execute()

  const coproductionPayload = mockSchema(CoproductionSchema, {
    email: coproductionOwnerPayload.email,
    offerId: offerPayload.id,
    ownerId: coproductionOwnerPayload.id,
    status: 'active',
    commission: 10,
  })
  await productsDb.insertInto('Coproductions').values(coproductionPayload).execute()

  const [coproductionId] = await services.coproduction.syncManyCoproduction(
    [
      {
        commission: 20,
        email: coproductionOwnerPayload.email,
      },
    ],
    offerPayload.id,
  )

  const coproduction = await productsDb
    .selectFrom('Coproductions')
    .selectAll()
    .where('id', '=', coproductionId!)
    .executeTakeFirst()

  expect(coproduction).toStrictEqual({
    id: coproductionId,
    email: coproductionOwnerPayload.email,
    offerId: offerPayload.id,
    ownerId: coproductionOwnerPayload.id,
    status: 'active',
    commission: 20,
    createdAt: expect.anything(),
    updatedAt: expect.anything(),
  })
})

test('Create coproduction and delete all user', async () => {
  const services = createServices(db, productsDb, apiDb, paymentsDb)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const coproductionOwnerPayload = mockSchema(UsersSchema, {
    email: `teste_${randomUUID()}@clickmax.io`,
  })
  await apiDb.insertInto('Users').values(coproductionOwnerPayload).execute()

  const sellerPayload = mockSchema(SellerSchema, {
    id: coproductionOwnerPayload.id,
  })
  await paymentsDb.insertInto('Sellers').values(sellerPayload).execute()

  const productPayload = mockSchema(ProductSchema, { ownerId, projectId })
  await productsDb.insertInto('Products').values(productPayload).execute()

  const offerPayload = mockSchema(OfferSchema, {
    ownerId,
    productId: productPayload.id,
    deletedAt: null,
    offerSupportEmailId: null,
  })
  await productsDb.insertInto('Offers').values(offerPayload).execute()

  const coproductionPayload = mockSchema(CoproductionSchema, {
    email: coproductionOwnerPayload.email,
    offerId: offerPayload.id,
    ownerId: coproductionOwnerPayload.id,
    status: 'active',
    commission: 10,
  })
  await productsDb.insertInto('Coproductions').values(coproductionPayload).execute()

  await services.coproduction.syncManyCoproduction([], offerPayload.id)

  const coproductions = await productsDb
    .selectFrom('Coproductions')
    .selectAll()
    .where('offerId', '=', offerPayload.id)
    .execute()

  expect(coproductions).toStrictEqual([])
})

test('Create coproduction and delete one user', async () => {
  const services = createServices(db, productsDb, apiDb, paymentsDb)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const coproductionOwnersPayload = [
    mockSchema(UsersSchema, {
      email: `teste_${randomUUID()}@clickmax.io`,
    }),
    mockSchema(UsersSchema, {
      email: `teste_${randomUUID()}@clickmax.io`,
    }),
  ]
  await apiDb.insertInto('Users').values(coproductionOwnersPayload).execute()

  const sellersPayload = [
    mockSchema(SellerSchema, {
      id: coproductionOwnersPayload[0]!.id,
    }),
    mockSchema(SellerSchema, {
      id: coproductionOwnersPayload[1]!.id,
    }),
  ]
  await paymentsDb.insertInto('Sellers').values(sellersPayload).execute()

  const productPayload = mockSchema(ProductSchema, { ownerId, projectId })
  await productsDb.insertInto('Products').values(productPayload).execute()

  const offerPayload = mockSchema(OfferSchema, {
    ownerId,
    productId: productPayload.id,
    deletedAt: null,
    offerSupportEmailId: null,
  })
  await productsDb.insertInto('Offers').values(offerPayload).execute()

  const coproductionsPayload = [
    mockSchema(CoproductionSchema, {
      email: coproductionOwnersPayload[0]!.email,
      offerId: offerPayload.id,
      ownerId: coproductionOwnersPayload[0]!.id,
      status: 'active',
      commission: 10,
    }),
    mockSchema(CoproductionSchema, {
      email: coproductionOwnersPayload[1]!.email,
      offerId: offerPayload.id,
      ownerId: coproductionOwnersPayload[1]!.id,
      status: 'active',
      commission: 10,
    }),
  ]
  await productsDb.insertInto('Coproductions').values(coproductionsPayload).execute()

  const [coproductionId] = await services.coproduction.syncManyCoproduction(
    [
      {
        commission: 10,
        email: coproductionOwnersPayload[0]!.email,
      },
    ],
    offerPayload.id,
  )

  const coproductions = await productsDb
    .selectFrom('Coproductions')
    .selectAll()
    .where('offerId', '=', offerPayload.id)
    .execute()

  expect(coproductions).toStrictEqual([
    {
      id: coproductionId,
      email: coproductionOwnersPayload[0]!.email,
      offerId: offerPayload.id,
      ownerId: coproductionOwnersPayload[0]!.id,
      status: 'active',
      commission: 10,
      createdAt: expect.anything(),
      updatedAt: expect.anything(),
    },
  ])
})

test('Create coproduction throws user not found', async () => {
  const services = createServices(db, productsDb, apiDb, paymentsDb)

  const createManyCoproduction = async () =>
    await services.coproduction.syncManyCoproduction(
      [
        {
          commission: 10,
          email: `teste_${randomUUID()}@clickmax.io`,
        },
      ],
      randomUUID(),
    )

  await expect(createManyCoproduction()).rejects.toThrow('User not found')
})

test('Create coproduction throws total commission must be less than 100', async () => {
  const services = createServices(db, productsDb, apiDb, paymentsDb)

  const createManyCoproduction = async () =>
    await services.coproduction.syncManyCoproduction(
      [
        {
          commission: 50,
          email: `teste_${randomUUID()}@clickmax.io`,
        },
        {
          commission: 10,
          email: `teste_${randomUUID()}@clickmax.io`,
        },
        {
          commission: 40,
          email: `teste_${randomUUID()}@clickmax.io`,
        },
      ],
      randomUUID(),
    )

  await expect(createManyCoproduction()).rejects.toThrow('Total commission must be less than 100')
})

test('Create coproduction throws seller not found', async () => {
  const services = createServices(db, productsDb, apiDb, paymentsDb)

  const coproductionOwnerPayload = mockSchema(UsersSchema, {
    email: `teste_${randomUUID()}@clickmax.io`,
  })
  await apiDb.insertInto('Users').values(coproductionOwnerPayload).execute()

  const createManyCoproduction = async () =>
    await services.coproduction.syncManyCoproduction(
      [
        {
          commission: 10,
          email: coproductionOwnerPayload.email,
        },
      ],
      randomUUID(),
    )

  await expect(createManyCoproduction()).rejects.toThrow('User not found')
})

test('Get coproductions', async () => {
  const services = createServices(db, productsDb, apiDb)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const coproductionOwner = mockSchema(UsersSchema, {
    email: `teste_${randomUUID()}@clickmax.io`,
  })
  await apiDb.insertInto('Users').values(coproductionOwner).execute()

  const productPayload = mockSchema(ProductSchema, { ownerId, projectId })
  await productsDb.insertInto('Products').values(productPayload).execute()

  const offerPayload = mockSchema(OfferSchema, {
    ownerId,
    productId: productPayload.id,
    deletedAt: null,
    offerSupportEmailId: null,
  })
  await productsDb.insertInto('Offers').values(offerPayload).execute()

  const coproductionPayload = mockSchema(CoproductionSchema, {
    email: coproductionOwner.email,
    offerId: offerPayload.id,
    ownerId: coproductionOwner.id,
    status: 'active',
    commission: 10,
  })
  await productsDb.insertInto('Coproductions').values(coproductionPayload).execute()

  const coproductions = await services.coproduction.getCoproductions(offerPayload.id)

  expect(coproductions).toStrictEqual([
    {
      email: coproductionPayload.email,
      commission: coproductionPayload.commission,
    },
  ])
})

test('Get coproductions by owner id', async () => {
  const services = createServices(db, productsDb, apiDb)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const coproductionOwner = mockSchema(UsersSchema, {
    email: `teste_${randomUUID()}@clickmax.io`,
  })
  await apiDb.insertInto('Users').values(coproductionOwner).execute()

  const productPayload = mockSchema(ProductSchema, { ownerId, projectId })
  await productsDb.insertInto('Products').values(productPayload).execute()

  const offerPayload = mockSchema(OfferSchema, {
    ownerId,
    productId: productPayload.id,
    deletedAt: null,
    offerSupportEmailId: null,
  })
  await productsDb.insertInto('Offers').values(offerPayload).execute()

  const coproductionPayload = mockSchema(CoproductionSchema, {
    email: coproductionOwner.email,
    offerId: offerPayload.id,
    ownerId: coproductionOwner.id,
    status: 'active',
    commission: 10,
  })
  await productsDb.insertInto('Coproductions').values(coproductionPayload).execute()

  const coproductions = await services.coproduction.getCoproductionsByOwnerId(coproductionOwner.id)

  expect(coproductions).toStrictEqual([
    {
      commission: coproductionPayload.commission,
      name: offerPayload.name,
      originalPrice: offerPayload.originalPrice,
      newPrice: offerPayload.newPrice || null,
      type: offerPayload.type,
    },
  ])
})
