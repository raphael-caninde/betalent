import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

describe('remove user image', () => {
  it('should remove the user profile image', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const user = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { imageUrl: `https://example.com/${randomUUID()}` }))
      .returningAll()
      .executeTakeFirstOrThrow()

    await services.usersService.removeUserImage(user.id)

    const updatedUser = await db
      .selectFrom('api.Users')
      .select('imageUrl')
      .where('id', '=', user.id)
      .executeTakeFirstOrThrow()

    expect(updatedUser.imageUrl).toStrictEqual(null)
  })
})
