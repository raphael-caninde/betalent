import { GroupDao } from '@module/identity/dao/group-dao.js'
import { db } from '@shared/database/kysely.js'
import { groupMock, organizationMock, userMock } from '@shared/database/mocks.js'
import { sql } from 'kysely'
import { afterAll, beforeAll, expect, test } from 'vitest'

beforeAll(async () => {
  await sql`START TRANSACTION`.execute(db)
})

afterAll(async () => {
  await sql`ROLLBACK`.execute(db)
})

test('should get groups by userId', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const groupDao = new GroupDao(db)

  const user = await db
    .insertInto('identity.users')
    .values(userMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  const organization = await db
    .insertInto('identity.organizations')
    .values(organizationMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  const orgUser = await db
    .insertInto('identity.organizationUsers')
    .values({
      userId: user.id,
      organizationId: organization.id,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  const group = await db
    .insertInto('identity.groups')
    .values(groupMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  await db
    .insertInto('identity.organizationUserGroups')
    .values({
      organizationUserId: orgUser.id,
      groupId: group.id,
    })
    .execute()

  cleanup.push(async () => {
    await db.deleteFrom('identity.organizationUserGroups').where('groupId', '=', group.id).execute()
    await db.deleteFrom('identity.groups').where('id', '=', group.id).execute()
    await db.deleteFrom('identity.organizationUsers').where('id', '=', orgUser.id).execute()
    await db.deleteFrom('identity.organizations').where('id', '=', organization.id).execute()
    await db.deleteFrom('identity.users').where('id', '=', user.id).execute()
  })

  const groups = await groupDao.getByUserID(user.id)

  expect(groups).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        id: group.id,
        name: group.name,
      }),
    ]),
  )

  await Promise.all(cleanup.map((fn) => fn()))
})

test('should create a new group', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const groupDao = new GroupDao(db)

  const user = await db
    .insertInto('identity.users')
    .values(userMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  const organization = await db
    .insertInto('identity.organizations')
    .values(organizationMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  const orgUser = await db
    .insertInto('identity.organizationUsers')
    .values({
      userId: user.id,
      organizationId: organization.id,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db
      .deleteFrom('identity.organizationUserGroups')
      .where('organizationUserId', '=', orgUser.id)
      .execute()
    await db.deleteFrom('identity.organizationUsers').where('id', '=', orgUser.id).execute()
    await db.deleteFrom('identity.organizations').where('id', '=', organization.id).execute()
    await db.deleteFrom('identity.users').where('id', '=', user.id).execute()
  })

  const groupName = 'Test Group'
  const group = await groupDao.create(groupName, orgUser.id)

  cleanup.push(async () => {
    await db.deleteFrom('identity.organizationUserGroups').where('groupId', '=', group.id).execute()
    await db.deleteFrom('identity.groups').where('id', '=', group.id).execute()
  })

  expect(group).toEqual(
    expect.objectContaining({
      id: expect.any(String),
      name: groupName,
      createdAt: expect.any(Date),
    }),
  )

  await Promise.all(cleanup.map((fn) => fn()))
})

test('should update group', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const groupDao = new GroupDao(db)

  const group = await db
    .insertInto('identity.groups')
    .values(groupMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.groups').where('id', '=', group.id).execute()
  })

  const updatedName = 'Updated Group Name'
  const updatedGroup = await groupDao.update(group.id, updatedName)

  expect(updatedGroup.name).toEqual(updatedName)

  await Promise.all(cleanup.map((fn) => fn()))
})

test('should delete group', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const groupDao = new GroupDao(db)

  const group = await db
    .insertInto('identity.groups')
    .values(groupMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.groups').where('id', '=', group.id).execute()
  })

  await groupDao.delete(group.id)

  const deletedGroup = await db
    .selectFrom('identity.groups')
    .where('identity.groups.id', '=', group.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(deletedGroup).toHaveProperty('deletedAt', expect.any(Date))

  await Promise.all(cleanup.map((fn) => fn()))
})

test('should get group by id', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const groupDao = new GroupDao(db)

  const group = await db
    .insertInto('identity.groups')
    .values(groupMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.groups').where('id', '=', group.id).execute()
  })

  const fetchedGroup = await groupDao.getById(group.id)

  expect(fetchedGroup).toEqual(
    expect.objectContaining({
      id: group.id,
      name: group.name,
      createdAt: expect.any(Date),
    }),
  )

  await Promise.all(cleanup.map((fn) => fn()))
})
