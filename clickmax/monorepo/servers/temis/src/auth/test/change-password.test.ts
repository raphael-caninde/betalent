import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import bcrypt from 'bcrypt'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

describe('Change Password', () => {
  it('should update an user password', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const user = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { password: bcrypt.hashSync('123456aB!', 10) }))
      .returningAll()
      .executeTakeFirstOrThrow()

    const response = await services.authService.changePassword(user.id, {
      oldPassword: '123456aB!',
      password: 'newPassword123!',
    })

    expect(response).toStrictEqual(true)

    const updatedUser = await db
      .selectFrom('api.Users')
      .select('password')
      .where('id', '=', user.id)
      .executeTakeFirstOrThrow()

    expect(bcrypt.compareSync('newPassword123!', updatedUser.password)).toStrictEqual(true)
  })
})
