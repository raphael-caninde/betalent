import { randomBytes } from 'node:crypto'
import { TestUserHeader } from '@clickmax/auth'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { OfferSchema, ProductSchema } from '@clickmax/models/products'
import type { FastifyInstance } from 'fastify'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { db } from '../../util/tests/databases.js'
import { createTestFastifyInstance } from '../../util/tests/fastify.js'

describe('Create user', () => {
  it('ensure that admin can create user legacy', async () => {
    const mockDispatcher: Array<unknown> = []
    const dispatcher = {
      dispatch: (...params: Array<unknown>) => mockDispatcher.push(params),
    } as unknown as FastifyInstance['dispatcher']

    const services = createServices(
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      dispatcher,
    )

    const firstName = `first-${randomBytes(5).toString('hex')}`
    const lastName = `last-${randomBytes(5).toString('hex')}`
    const email = `email-${randomBytes(5).toString('hex')}@email.com`
    const phone = '00000000000'
    const cpf = '00000000000'
    const plan = '0'

    const response = await services.users.createUser(
      {
        firstName,
        lastName,
        email,
        plan,
        cpf,
        phone,
      },
      null,
    )

    expect(response).toBeDefined()

    expect(mockDispatcher).toEqual(
      expect.arrayContaining([
        expect.arrayContaining([
          'checkout.internal.v1',
          expect.objectContaining({
            buyer: expect.objectContaining({
              email,
              document: cpf || '00000000000',
              telephone: {
                countryCode: phone?.slice(0, 2),
                areaCode: phone?.slice(2, 4),
                number: phone?.slice(4),
              },
            }),
          }),
          {
            mode: 'realtime',
            logger: null,
          },
        ]),
      ]),
    )
  })

  it('ensure that admin can create user with offer', async () => {
    const mockDispatcher: Array<unknown> = []
    const dispatcher = {
      dispatch: (...params: Array<unknown>) => mockDispatcher.push(params),
    } as unknown as FastifyInstance['dispatcher']

    const services = createServices(
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      dispatcher,
    )

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const product = await db
      .insertInto('products.Products')
      .values(mockSchema(ProductSchema, { ownerId: owner.id }))
      .returningAll()
      .executeTakeFirstOrThrow()

    await db
      .insertInto('products.Offers')
      .values(
        mockSchema(OfferSchema, {
          ownerId: owner.id,
          productId: product.id,
          offerSupportEmailId: null,
          additionalInfo: {
            plan: {
              items: {
                ticto_code: 'ZC9866269C',
              },
            },
          },
        }),
      )
      .returningAll()
      .execute()

    const firstName = `first-${randomBytes(5).toString('hex')}`
    const lastName = `last-${randomBytes(5).toString('hex')}`
    const email = `email-${randomBytes(5).toString('hex')}@email.com`
    const phone = '00000000000'
    const cpf = '000 000 000 00'
    const plan = 'ZC9866269C'

    const response = await services.users.createUser(
      {
        firstName,
        lastName,
        email,
        plan,
        cpf,
        phone,
      },
      null,
    )

    expect(response).toBeDefined()

    expect(mockDispatcher).toEqual(
      expect.arrayContaining([
        expect.arrayContaining([
          'checkout.internal.v1',
          expect.objectContaining({
            buyer: expect.objectContaining({
              email,
              document: cpf.replace(/\D/g, '') || '00000000000',
              telephone: {
                countryCode: phone?.slice(0, 2),
                areaCode: phone?.slice(2, 4),
                number: phone?.slice(4),
              },
            }),
          }),
          {
            mode: 'realtime',
            logger: null,
          },
        ]),
      ]),
    )
  })

  it('ensure that admin can not create user with invalid offer', async () => {
    await using app = await createTestFastifyInstance(false)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const firstName = `first-${randomBytes(5).toString('hex')}`
    const lastName = `last-${randomBytes(5).toString('hex')}`
    const email = `email-${randomBytes(5).toString('hex')}@email.com`

    const response = await app
      .inject()
      .post('/user/create')
      .body({
        email,
        firstName,
        lastName,
        plan: 'PLANO INVÁlIDO',
      })
      .headers({ [TestUserHeader]: owner.id })
      .then((res) => res.json())

    expect(response).toMatchObject({
      statusCode: 400,
    })
  })
})
