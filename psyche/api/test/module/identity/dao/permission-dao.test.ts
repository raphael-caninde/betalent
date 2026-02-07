import { randomUUID } from 'node:crypto'
import { PermissionDao } from '@module/identity/dao/permission-dao.js'
import { GroupNotFound } from '@module/identity/exceptions.js'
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

test('should get user permissions', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const permissionDao = new PermissionDao(db)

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

  const permission = await db
    .insertInto('identity.permissions')
    .values({
      action: 'read',
      subject: 'organization',
      conditions: {},
      inverted: false,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  await db
    .insertInto('identity.organizationUserPermissions')
    .values({
      organizationUserId: orgUser.id,
      permissionId: permission.id,
    })
    .execute()

  cleanup.push(async () => {
    await db
      .deleteFrom('identity.organizationUserPermissions')
      .where('permissionId', '=', permission.id)
      .execute()
    await db.deleteFrom('identity.permissions').where('id', '=', permission.id).execute()
    await db.deleteFrom('identity.organizationUsers').where('id', '=', orgUser.id).execute()
    await db.deleteFrom('identity.organizations').where('id', '=', organization.id).execute()
    await db.deleteFrom('identity.users').where('id', '=', user.id).execute()
  })

  const permissions = await permissionDao.getUserPermissions(user.id)

  expect(permissions).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        action: permission.action,
        subject: permission.subject,
        conditions: permission.conditions,
        inverted: permission.inverted,
      }),
    ]),
  )

  await Promise.all(cleanup.map((fn) => fn()))
})

test('should create group permissions', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const permissionDao = new PermissionDao(db)

  const group = await db
    .insertInto('identity.groups')
    .values(groupMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  const permission = await db
    .insertInto('identity.permissions')
    .values({
      action: 'create',
      subject: 'organization',
      conditions: {},
      inverted: false,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db
      .deleteFrom('identity.permissionGroups')
      .where('permissionId', '=', permission.id)
      .execute()

    await db.deleteFrom('identity.permissions').where('id', '=', permission.id).execute()

    await db.deleteFrom('identity.groups').where('id', '=', group.id).execute()
  })

  const permissionGroups = await permissionDao.createGroupPermissions([permission.id], group.id)

  cleanup.push(async () => {
    await db
      .deleteFrom('identity.permissionGroups')
      .where(
        'id',
        'in',
        permissionGroups.map((pg) => pg.id),
      )
      .execute()
  })

  expect(permissionGroups).toHaveLength(1)
  expect(permissionGroups[0]).toEqual(
    expect.objectContaining({
      id: expect.any(String),
      permissionId: permission.id,
      groupId: group.id,
      createdAt: expect.any(Date),
    }),
  )

  await Promise.all(cleanup.map((fn) => fn()))
})

test('should get group permissions', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const permissionDao = new PermissionDao(db)

  const group = await db
    .insertInto('identity.groups')
    .values(groupMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  const permission = await db
    .insertInto('identity.permissions')
    .values({
      action: 'update',
      subject: 'organization',
      conditions: {},
      inverted: false,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  const permissionGroup = await db
    .insertInto('identity.permissionGroups')
    .values({
      permissionId: permission.id,
      groupId: group.id,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.permissionGroups').where('id', '=', permissionGroup.id).execute()
    await db.deleteFrom('identity.permissions').where('id', '=', permission.id).execute()
    await db.deleteFrom('identity.groups').where('id', '=', group.id).execute()
  })

  const groupPermissions = await permissionDao.getGroupPermissions(group.id)

  expect(groupPermissions).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        id: permissionGroup.id,
        action: permission.action,
        subject: permission.subject,
        conditions: permission.conditions,
        inverted: permission.inverted,
        name: group.name,
      }),
    ]),
  )

  await Promise.all(cleanup.map((fn) => fn()))
})

test('should delete group permission', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const permissionDao = new PermissionDao(db)

  const group = await db
    .insertInto('identity.groups')
    .values(groupMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  const permission = await db
    .insertInto('identity.permissions')
    .values({
      action: 'delete',
      subject: 'organization',
      conditions: {},
      inverted: false,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  const permissionGroup = await db
    .insertInto('identity.permissionGroups')
    .values({
      permissionId: permission.id,
      groupId: group.id,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.permissionGroups').where('id', '=', permissionGroup.id).execute()
    await db.deleteFrom('identity.permissions').where('id', '=', permission.id).execute()
    await db.deleteFrom('identity.groups').where('id', '=', group.id).execute()
  })

  await permissionDao.deleteGroupPermission(permissionGroup.id)

  const deletedPermissionGroup = await db
    .selectFrom('identity.permissionGroups')
    .where('identity.permissionGroups.id', '=', permissionGroup.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(deletedPermissionGroup).toHaveProperty('deletedAt', expect.any(Date))

  await Promise.all(cleanup.map((fn) => fn()))
})

test('should throw GroupNotFound when deleting non-existent group permission', async () => {
  const permissionDao = new PermissionDao(db)

  await expect(permissionDao.deleteGroupPermission(randomUUID())).rejects.toThrow(GroupNotFound)
})

test('should throw error when getting user permissions with invalid userId', async () => {
  const permissionDao = new PermissionDao(db)

  // @ts-expect-error Testing with invalid userId
  await expect(permissionDao.getUserPermissions()).rejects.toThrow('Missing parameter: userId')
})

test('should throw GroupNotFound when creating permissions for non-existent group', async () => {
  const permissionDao = new PermissionDao(db)

  await expect(permissionDao.createGroupPermissions(['some-id'], randomUUID())).rejects.toThrow(
    GroupNotFound,
  )
})
