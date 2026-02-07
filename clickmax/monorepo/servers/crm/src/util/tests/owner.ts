import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { db } from './databases.js'

export async function createFakeOwnerAndSeller() {
  const owner = await db
    .insertInto('api.Users')
    .values(mockSchema(UsersSchema))
    .returningAll()
    .executeTakeFirstOrThrow()

  const gateway = await db
    .insertInto('payments.Gateways')
    .values({
      id: randomUUID(),
      name: 'test',
      logoUrl: 'https://example.com/logo.png',
      rate: 1,
      endpointUrl: 'https://example.com/endpoint',
      isActive: true,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  const seller = await db
    .insertInto('payments.Sellers')
    .values({
      id: owner.id,
      mcc: 1234,
      accountType: 'company',
      birthdate: '1990-01-01',
      statementDescriptor: 'test',

      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      document: '1234567890',
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  const gatewaySeller = await db
    .insertInto('payments.GatewaySellers')
    .values({
      id: randomUUID(),
      sellerId: owner.id,
      gatewayId: gateway.id,
      createdAt: new Date(),
      updatedAt: new Date(),
      externalId: '1234567890',
      rate: 1,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  return {
    ...owner,
    gateway,
    seller,
    gatewaySeller,
  }
}
