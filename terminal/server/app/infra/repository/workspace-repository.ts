import type { initDatabase } from '~/server/database/database'
import type { NewWorkspace } from '../../core/models/workspace-model'

export class WorkspaceRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async create(workspace: NewWorkspace) {
    return await this.db.insertInto('workspaces').values(workspace).returningAll().executeTakeFirstOrThrow()
  }

  async getByName(name: string) {
    return this.db
      .selectFrom('workspaces')
      .where('name', '=', name)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getAll() {
    return this.db.selectFrom('workspaces').where('deletedAt', 'is', null).selectAll().execute()
  }

  async delete(id: string) {
    return this.db.updateTable('workspaces').set({ deletedAt: new Date() }).where('id', '=', id).execute()
  }

  async getById(id: string) {
    return this.db
      .selectFrom('workspaces')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getBySlug(slug: string) {
    return this.db
      .selectFrom('workspaces')
      .where('slug', '=', slug)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }
}
