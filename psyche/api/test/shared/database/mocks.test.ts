import { db } from '@shared/database/kysely.js'
import { organizationMock, userMock } from '@shared/database/mocks.js'
import { sql } from 'kysely'
import { afterAll, beforeAll, expect, test } from 'vitest'

beforeAll(async () => {
  await sql`START TRANSACTION`.execute(db)
})

afterAll(async () => {
  await sql`ROLLBACK`.execute(db)
})

test('Create a valid user mock', async () => {
  const user = userMock()

  const userPayload = await db
    .insertInto('identity.users')
    .values(user)
    .returning(['id'])
    .executeTakeFirstOrThrow()

  expect(userPayload.id).toEqual(user.id)
})

test('Create a valid organization mock', async () => {
  const organization = organizationMock()

  const organizationPayload = await db
    .insertInto('identity.organizations')
    .values(organization)
    .returning(['id'])
    .executeTakeFirstOrThrow()

  expect(organizationPayload.id).toEqual(organization.id)
})
