import type { CategoryDao } from '@module/admin/infra/dao/category-dao.js'
import type { InternalPaginateSchema } from '@shared/database/database-plugin.js'
import type { Category } from '@shared/database/types.js'
import type { Insertable, Updateable } from 'kysely'

export class CategoryService {
  constructor(private dao: CategoryDao) {}

  async list(paginate: InternalPaginateSchema) {
    const categories = await this.dao.list(paginate)

    return categories
  }

  async create(input: Insertable<Category>) {
    return this.dao.create(input)
  }

  async findById(id: string) {
    return this.dao.findById(id)
  }

  async update(id: string, input: Updateable<Category>) {
    return this.dao.update(id, input)
  }

  async delete(id: string) {
    return this.dao.delete(id)
  }
}
