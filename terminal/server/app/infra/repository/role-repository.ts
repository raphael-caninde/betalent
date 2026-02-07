import type { initDatabase } from '~/server/database/database'

export class RoleRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async getById(id: string) {
    return await this.db.selectFrom('roles').selectAll().where('id', '=', id).executeTakeFirst()
  }

  async getAll() {
    return await this.db.selectFrom('roles').selectAll().execute()
  }
}
