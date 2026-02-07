import type { initDatabase } from '~/server/database/database'

export class StepRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async getByName(name: string) {
    return await this.db
      .selectFrom('steps')
      .where('name', '=', name)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getById(id: string) {
    return await this.db
      .selectFrom('steps')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getAll() {
    return await this.db.selectFrom('steps').where('deletedAt', 'is', null).selectAll().execute()
  }
}
