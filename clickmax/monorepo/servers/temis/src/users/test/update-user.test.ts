import { randomBytes, randomUUID } from 'node:crypto'
import { AddressesSchema, UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

describe('Update user', () => {
  it('ensures user update', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const user = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    await db
      .insertInto('api.Addresses')
      .values(mockSchema(AddressesSchema, { userId: user.id }))
      .returningAll()
      .executeTakeFirstOrThrow()

    {
      const name = `user-${randomUUID()}`
      const phone = `55${randomBytes(9).toString('hex')}`
      const cpf = `${randomBytes(9).toString('hex')}`
      const configs = { isViewModalFunnelBuild: true, isViewModalVideoClickmax: true }
      const kyc = {
        version: '1.0.1',
        data: {
          question01: { value: 'answer01' },
        },
      }
      const birthDate = new Date()
      const city = 'New York'
      const state = 'NY'
      const country = 'United States'
      const street = '123 Main St'
      const number = '123'
      const neighborhood = 'Downtown'
      const zipCode = '10001'
      const complement = 'Suite A'

      await services.usersService.updateUser(user.id, {
        name,
        phone,
        cpf,
        configs,
        kyc,
        birthDate,
        city,
        state,
        country,
        street,
        number,
        neighborhood,
        zipCode,
        complement,
      })

      const [updatedUser, userInfo, userAddress] = await Promise.all([
        db.selectFrom('api.Users').selectAll().where('id', '=', user.id).executeTakeFirstOrThrow(),
        db
          .selectFrom('api.UserInfos')
          .selectAll()
          .where('ownerId', '=', user.id)
          .executeTakeFirstOrThrow(),
        db
          .selectFrom('api.Addresses')
          .selectAll()
          .where('userId', '=', user.id)
          .executeTakeFirstOrThrow(),
      ])

      expect(updatedUser.configs).toStrictEqual(configs)
      expect(updatedUser.kyc).toStrictEqual(kyc)
      expect(updatedUser.phone).toStrictEqual(phone)

      expect(userInfo.birthDate).toStrictEqual(expect.any(Date))
      expect(userInfo.cpf).toStrictEqual(cpf)

      expect(userAddress.city).toStrictEqual(city)
      expect(userAddress.state).toStrictEqual(state)
      expect(userAddress.country).toStrictEqual(country)
      expect(userAddress.street).toStrictEqual(street)
      expect(userAddress.number).toStrictEqual(number)
      expect(userAddress.neighborhood).toStrictEqual(neighborhood)
      expect(userAddress.zipCode).toStrictEqual(zipCode)
      expect(userAddress.complement).toStrictEqual(complement)
    }
  })

  it('should not update the users cpf', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const user = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { phone: null }))
      .returningAll()
      .executeTakeFirstOrThrow()

    {
      const name = `user-${randomUUID()}`
      const cpf1 = `${randomBytes(9).toString('hex')}`
      const cpf2 = `${randomBytes(9).toString('hex')}`

      await services.usersService.updateUser(user.id, {
        name,
        cpf: cpf1,
      })

      await services.usersService.updateUser(user.id, {
        name,
        cpf: cpf2,
      })

      const userInfo = await db
        .selectFrom('api.UserInfos')
        .selectAll()
        .where('ownerId', '=', user.id)
        .executeTakeFirstOrThrow()

      expect(userInfo.cpf).toStrictEqual(cpf1)
    }
  })

  it('should update the users address', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const user = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { phone: null }))
      .returningAll()
      .executeTakeFirstOrThrow()

    const city = 'New York'
    const state = 'NY'
    const country = 'United States'
    const street = '123 Main St'
    const number = '123'
    const neighborhood = 'Downtown'
    const zipCode = '10001'
    const complement = 'Suite A'

    await services.usersService.updateUser(user.id, {
      name: `user-${randomUUID()}`,
      city,
      state,
      country,
      street,
      number,
      neighborhood,
      zipCode,
      complement,
    })

    const userAddress = await db
      .selectFrom('api.Addresses')
      .selectAll()
      .where('userId', '=', user.id)
      .executeTakeFirstOrThrow()

    expect(userAddress.city).toStrictEqual(city)
    expect(userAddress.state).toStrictEqual(state)
    expect(userAddress.country).toStrictEqual(country)
    expect(userAddress.street).toStrictEqual(street)
    expect(userAddress.number).toStrictEqual(number)
    expect(userAddress.neighborhood).toStrictEqual(neighborhood)
    expect(userAddress.zipCode).toStrictEqual(zipCode)
    expect(userAddress.complement).toStrictEqual(complement)

    const city2 = 'San Francisco'

    await services.usersService.updateUser(user.id, {
      name: `user-${randomUUID()}`,
      city: city2,
    })

    const userAddress2 = await db
      .selectFrom('api.Addresses')
      .selectAll()
      .where('userId', '=', user.id)
      .executeTakeFirstOrThrow()

    expect(userAddress2.city).toStrictEqual(city2)
    expect(userAddress2.state).toStrictEqual(state)
  })
})
