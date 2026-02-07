import { OrganizationDao } from '@module/identity/dao/organization-dao.js'
import { UserDao } from '@module/identity/dao/user-dao.js'
import type { CreateOrganizationModel, CreateUserModel } from '@module/identity/models.js'
import { UserService } from '@module/identity/services/user-service.js'
import { db } from '@shared/database/kysely.js'
import { organizationMock } from '@shared/database/mocks.js'
import { sql } from 'kysely'
import { afterAll, beforeAll, expect, test } from 'vitest'

beforeAll(async () => {
  await sql`START TRANSACTION`.execute(db)
})

afterAll(async () => {
  await sql`ROLLBACK`.execute(db)
})

test('should get all organizations', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const organizationDao = new OrganizationDao(db)

  const newOrgs = await db
    .insertInto('identity.organizations')
    .values([organizationMock(), organizationMock()])
    .returning('id')
    .execute()

  cleanup.push(async () => {
    await db
      .deleteFrom('identity.organizations')
      .where(
        'id',
        'in',
        newOrgs.map((org) => org.id),
      )
      .execute()
  })
  const allOrganizations = await organizationDao.getOrganizations()

  expect(allOrganizations).toHaveLength(2)

  await Promise.all(cleanup.map((fn) => fn()))
})

test('should create new organization', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const organizationDao = new OrganizationDao(db)

  const body: CreateOrganizationModel = {
    name: 'org',
  }
  const userDao = new UserDao(db)
  const userService = new UserService(userDao)

  const bodyUser: CreateUserModel = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'JoohnDoe@email.com',
    password: '123456aB!',
    termsAcceptance: {
      termsOfService: true,
      privacyPolicy: true,
    },
  }

  const user = await userService.createUser(bodyUser)
  const organizationPayload = await organizationDao.createOrganization(body, user.id)

  cleanup.push(async () => {
    const organizationUser = await db
      .selectFrom('identity.organizationUsers')
      .select('id')
      .where('organizationId', '=', organizationPayload.id)
      .where('userId', '=', user.id)
      .executeTakeFirstOrThrow()

    await db
      .deleteFrom('identity.organizationUserPermissions')
      .where('organizationUserId', '=', organizationUser.id)
      .execute()

    await db
      .deleteFrom('identity.organizationUserGroups')
      .where('organizationUserId', '=', organizationUser.id)
      .execute()

    await db
      .deleteFrom('identity.organizationUsers')
      .where('id', '=', organizationUser.id)
      .execute()

    await db.deleteFrom('identity.organizations').where('id', '=', organizationPayload.id).execute()
  })

  expect(organizationPayload).toEqual(
    expect.objectContaining({
      id: expect.any(String),
      name: body.name,
      createdAt: expect.any(Date),
    }),
  )

  await Promise.all(cleanup.map((fn) => fn()))
})

test('should update organization', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const organizationDao = new OrganizationDao(db)

  const organizationPayload = await db
    .insertInto('identity.organizations')
    .values(organizationMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  const updatedOrganization = await organizationDao.updateOrganization(organizationPayload.id, {
    name: 'new name',
  })

  cleanup.push(async () => {
    await db.deleteFrom('identity.organizations').where('id', '=', organizationPayload.id).execute()
  })

  expect(updatedOrganization.name).toEqual('new name')

  await Promise.all(cleanup.map((fn) => fn()))
})

test('should delete organization', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const organizationDao = new OrganizationDao(db)

  const organizationPayload = await db
    .insertInto('identity.organizations')
    .values(organizationMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  await organizationDao.deleteOrganization(organizationPayload.id)

  cleanup.push(async () => {
    await db.deleteFrom('identity.organizations').where('id', '=', organizationPayload.id).execute()
  })

  const deletedUser = await db
    .selectFrom('identity.organizations')
    .where('identity.organizations.id', '=', organizationPayload.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(deletedUser).toHaveProperty('deletedAt', expect.any(Date))

  await Promise.all(cleanup.map((fn) => fn()))
})
