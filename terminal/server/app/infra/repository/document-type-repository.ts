import type { initDatabase } from '~/server/database/database'
import type { NewDocumentType, UpdateDocumentType } from '../../core/models/document-type.model'

export class DocumentTypeRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async create(documentType: NewDocumentType) {
    return await this.db.insertInto('documentTypes').values(documentType).returningAll().executeTakeFirstOrThrow()
  }

  async getByName(name: string) {
    return await this.db
      .selectFrom('documentTypes')
      .where('name', '=', name)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getAll() {
    return await this.db.selectFrom('documentTypes').where('deletedAt', 'is', null).selectAll().execute()
  }

  async update(id: string, data: UpdateDocumentType) {
    return await this.db
      .updateTable('documentTypes')
      .set(data)
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  async delete(id: string) {
    return this.db.updateTable('documentTypes').set({ deletedAt: new Date() }).where('id', '=', id).execute()
  }

  async getById(id: string) {
    return await this.db
      .selectFrom('documentTypes')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }
}
