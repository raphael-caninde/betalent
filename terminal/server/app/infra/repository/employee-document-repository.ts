import type { initDatabase } from '~/server/database/database'
import type { NewEmployeeDocument, UpdateEmployeeDocument } from '../../core/models/employee-document.model'

export class EmployeeDocumentRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async create(employeeDocument: NewEmployeeDocument) {
    return await this.db
      .insertInto('employeeDocuments')
      .values(employeeDocument)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  async update(id: string, data: UpdateEmployeeDocument) {
    return await this.db
      .updateTable('employeeDocuments')
      .set(data)
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  async delete(id: string) {
    return await this.db.updateTable('employeeDocuments').set({ deletedAt: new Date() }).where('id', '=', id).execute()
  }

  async getById(id: string) {
    return await this.db
      .selectFrom('employeeDocuments')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getAllByEmployeeId(employeeId: string) {
    return await this.db
      .selectFrom('employeeDocuments')
      .where('employeeId', '=', employeeId)
      .where('deletedAt', 'is', null)
      .selectAll()
      .execute()
  }
}
