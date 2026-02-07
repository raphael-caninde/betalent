import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { OfferSchema, ProductSchema } from '@clickmax/models/products'
import bcrypt from 'bcrypt'
import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { apiDb, db, paymentsDb, productsDb } from '../../util/test/databases.js'
import { s3 } from '../../util/test/mocks.js'

test('Create offer and ensure support email fallback to user. Then, update offer with support email', async () => {
  const services = createServices(db, productsDb, apiDb, paymentsDb, undefined, s3)

  const password = 'password'
  const userPayload = mockSchema(UsersSchema, {
    password: await bcrypt.hash(password, 10),
  })
  await apiDb.insertInto('Users').values(userPayload).execute()

  const ownerId = userPayload.id
  const projectId = randomUUID()
  const productPayload = mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null })
  await productsDb.insertInto('Products').values(productPayload).execute()

  const offerPayload = mockSchema(OfferSchema, {
    ownerId,
    productId: productPayload.id,
    deletedAt: null,
    firstSaleAt: new Date(),
    requiredAddress: false,
    offerSupportEmailId: null,
  })
  await productsDb.insertInto('Offers').values(offerPayload).execute()

  const offerResponse = await services.offer.createOffer({
    ownerId,
    productId: productPayload!.id,
    name: offerPayload.name,
    currency: offerPayload.currency,
    originalPrice: offerPayload.originalPrice,
    type: offerPayload.type,
    externalUrl: offerPayload.externalUrl || null,
    newPrice: offerPayload.newPrice || null,
    isMain: false,
    country: offerPayload.country || null,
    description: offerPayload.description || null,
    language: offerPayload.language || null,
    limitToRefund: offerPayload.limitToRefund || null,
    showTimer: offerPayload.showTimer,
    requiredAddress: offerPayload?.requiredAddress,
    paymentConfig: {
      pix: {
        active: true,
      },
      boleto: {
        active: false,
      },
      credit: {
        active: false,
        installments: null,
      },
      recurrence: null,
    },
  })

  const offer = await productsDb
    .selectFrom('Offers')
    .selectAll()
    .where('id', '=', offerResponse.id)
    .where('ownerId', '=', ownerId)
    .where('productId', '=', offerResponse.productId)
    .executeTakeFirstOrThrow()

  expect(offer.supportEmail).toBe(userPayload.email)
  expect(offer.offerSupportEmailId).toBe(null)

  const offerSupportEmailPayload = await productsDb
    .insertInto('OffersSupportEmail')
    .values({
      ownerId,
      email: `${randomUUID()}@clickmax.io`,
      token: randomUUID(),
      verifiedAt: null,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  // Trying to update offer with support email not validated
  await expect(
    services.offer.updateOffer(
      {
        ownerId,
        id: offer.id,
      },
      {
        ...offer,
        productType: 'internal',
        offerSupportEmailId: offerSupportEmailPayload.id,
      },
      null,
    ),
  ).rejects.toThrow('Support email not verified')

  await services.offer.validateSupportEmail(ownerId, offerSupportEmailPayload.token!)

  await services.offer.updateOffer(
    {
      ownerId,
      id: offer.id,
    },
    {
      ...offer,
      productType: 'internal',
      offerSupportEmailId: offerSupportEmailPayload.id,
    },
    null,
  )

  const offerUpdated = await productsDb
    .selectFrom('Offers')
    .selectAll()
    .where('id', '=', offer.id)
    .executeTakeFirstOrThrow()

  expect(offerUpdated.supportEmail).toBe(offerSupportEmailPayload.email)
  expect(offerUpdated.offerSupportEmailId).toBe(offerSupportEmailPayload.id)
})
