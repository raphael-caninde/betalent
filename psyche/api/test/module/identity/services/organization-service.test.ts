import { randomUUID } from 'node:crypto'
import { GroupDao } from '@module/identity/dao/group-dao.js'
import { OrganizationDao } from '@module/identity/dao/organization-dao.js'
import { UserDao } from '@module/identity/dao/user-dao.js'
import { OrganizationNotFound } from '@module/identity/exceptions.js'
import type { CreateOrganizationModel, CreateUserModel } from '@module/identity/models.js'
import { OrganizationService } from '@module/identity/services/organization-service.js'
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

test('Should get all organizations', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const organizationDao = new OrganizationDao(db)
  const userDao = new UserDao(db)
  const groupDao = new GroupDao(db)
  const organizationService = new OrganizationService(organizationDao, userDao, groupDao)

  const organizationPayload = await db
    .insertInto('identity.organizations')
    .values([organizationMock(), organizationMock()])
    .returningAll()
    .execute()

  cleanup.push(async () => {
    await db
      .deleteFrom('identity.organizations')
      .where(
        'id',
        'in',
        organizationPayload.map((org) => org.id),
      )
      .execute()
  })

  const organizations = await organizationService.getOrganization()

  expect(organizations).toHaveLength(2)

  await Promise.all(cleanup.map((fn) => fn()))
})

test('Should create a new organization', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const organizationDao = new OrganizationDao(db)
  const userDao = new UserDao(db)
  const groupDao = new GroupDao(db)
  const organizationService = new OrganizationService(organizationDao, userDao, groupDao)

  const userService = new UserService(userDao)

  const bodyUser: CreateUserModel = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'Jo0hnDooe@email.com',
    password: '123456aB!',
    termsAcceptance: {
      termsOfService: true,
      privacyPolicy: true,
    },
  }

  const user = await userService.createUser(bodyUser)

  const body: CreateOrganizationModel = {
    name: 'org',
  }

  const newOrganization = await organizationService.createOrganization(body, user.id)

  cleanup.push(async () => {
    const organizationUser = await db
      .selectFrom('identity.organizationUsers')
      .select('id')
      .where('organizationId', '=', newOrganization.id)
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

    await db.deleteFrom('identity.organizations').where('id', '=', newOrganization.id).execute()
  })

  cleanup.push(async () => {
    await db.deleteFrom('identity.users').where('id', '=', user.id).execute()
  })

  expect(newOrganization).toEqual({
    id: expect.any(String),
    name: body.name,
    createdAt: expect.any(Date),
  })

  await Promise.all(cleanup.map((fn) => fn()))
})

test('Should update organization', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const organizationDao = new OrganizationDao(db)
  const userDao = new UserDao(db)
  const groupDao = new GroupDao(db)
  const organizationService = new OrganizationService(organizationDao, userDao, groupDao)

  const organizationPayload = await db
    .insertInto('identity.organizations')
    .values(organizationMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.organizations').where('id', '=', organizationPayload.id).execute()
  })

  const updatedOrganization = await organizationService.updateOrganization(organizationPayload.id, {
    name: 'new name',
  })

  expect(updatedOrganization.name).toEqual('new name')

  await Promise.all(cleanup.map((fn) => fn()))
})

test('Should throw OrganizationNotFound when updating non-existing organization', async () => {
  const organizationDao = new OrganizationDao(db)
  const userDao = new UserDao(db)
  const groupDao = new GroupDao(db)
  const organizationService = new OrganizationService(organizationDao, userDao, groupDao)

  const update = async () =>
    await organizationService.updateOrganization(randomUUID(), {
      name: 'Non Existing Organization',
    })

  await expect(update()).rejects.toThrowError(OrganizationNotFound)
})

test('Should delete organization', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const organizationDao = new OrganizationDao(db)
  const userDao = new UserDao(db)
  const groupDao = new GroupDao(db)
  const organizationService = new OrganizationService(organizationDao, userDao, groupDao)

  const organizationPayload = await db
    .insertInto('identity.organizations')
    .values(organizationMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.organizations').where('id', '=', organizationPayload.id).execute()
  })

  const isDeleted = await organizationService.deleteOrganization(organizationPayload.id)

  expect(isDeleted).toBe(true)

  await Promise.all(cleanup.map((fn) => fn()))
})
