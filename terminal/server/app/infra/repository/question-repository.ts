import type { initDatabase } from '~/server/database/database'
export class QuestionRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async getByServiceType(serviceType: string) {
    return await this.db
      .selectFrom('questions')
      .where('servicesType', '=', serviceType)
      .where('deletedAt', 'is', null)
      .selectAll()
      .execute()
  }

  async getById(id: string) {
    return await this.db
      .selectFrom('questions')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }
}
