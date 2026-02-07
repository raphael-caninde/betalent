import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

describe('Delete packs by id', () => {
  it('ensure delete pack by id', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const name = `pack-1-${randomUUID()}`

    const pack = await services.packsService.createPack(owner.id, {
      name,
    })

    const response = await services.packsService.deletePack(owner.id, pack.id)

    expect(response).toEqual(true)

    const packDeleted = await db
      .selectFrom('api.Packs')
      .selectAll()
      .where('id', '=', pack.id)
      .executeTakeFirst()

    expect(packDeleted?.deletedAt).toBeInstanceOf(Date)
  })

  it('ensure pack not found', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const nonExistentPackId = randomUUID()

    await expect(services.packsService.deletePack(owner.id, nonExistentPackId)).rejects.toThrow()
  })
})
