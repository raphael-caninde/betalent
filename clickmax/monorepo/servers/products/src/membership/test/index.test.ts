import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { OfferSchema, ProductSchema } from '@clickmax/models/products'
import bcrypt from 'bcrypt'
import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { apiDb, db, productsDb } from '../../util/test/databases.js'

test('Update offer membership ready to review', async () => {
  const services = createServices(db, productsDb, apiDb)

  const password = 'password'
  const userPayload = mockSchema(UsersSchema, {
    password: await bcrypt.hash(password, 10),
  })
  await apiDb.insertInto('Users').values(userPayload).execute()

  const ownerId = userPayload.id

  const projectId = randomUUID()

  const productsPayload = [
    { ...mockSchema(ProductSchema), ownerId, projectId },
    { ...mockSchema(ProductSchema), ownerId, projectId },
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      type: 'community',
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

  const payload = {
    membershipData: offersPayload[1]!.membershipData,
    offerId: offersPayload[0]!.id,
  }

  const offerMembership = await services.membership.updateOfferMembership(payload, ownerId, null)

  expect(offerMembership).toStrictEqual({
    membershipData: offersPayload[1]!.membershipData,
    offerId: offersPayload[0]!.id,
    name: offersPayload[0]!.name,
    type: offersPayload[0]!.type,
    salesCount: offersPayload[0]!.salesCount,
  })
})

test('Update offer membership not ready to review', async () => {
  const services = createServices(db, productsDb, apiDb)

  const password = 'password'
  const userPayload = mockSchema(UsersSchema, {
    password: await bcrypt.hash(password, 10),
  })
  await apiDb.insertInto('Users').values(userPayload).execute()

  const ownerId = userPayload.id

  const projectId = randomUUID()

  const productsPayload = [
    { ...mockSchema(ProductSchema), ownerId, projectId },
    { ...mockSchema(ProductSchema), ownerId, projectId },
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      type: 'event',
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

  const payload = {
    membershipData: offersPayload[1]!.membershipData,
    offerId: offersPayload[0]!.id,
  }

  const offerMembership = await services.membership.updateOfferMembership(payload, ownerId, null)

  expect(offerMembership).toStrictEqual({
    membershipData: offersPayload[1]!.membershipData,
    offerId: offersPayload[0]!.id,
    name: offersPayload[0]!.name,
    type: offersPayload[0]!.type,
    salesCount: offersPayload[0]!.salesCount,
  })
})
