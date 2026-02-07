import type { ApplicationContract } from '@ioc:Adonis/Core/Application'

import NotFoundException from 'App/Exceptions/NotFoundException'

export default class QueryBuilderProvider {
  constructor(protected app: ApplicationContract) {}

  public async boot() {
    const { ModelQueryBuilder } = this.app.container.resolveBinding('Adonis/Lucid/Database')

    ModelQueryBuilder.macro('firstOrNotFound', async function () {
      try {
        return await this.firstOrFail()
      } catch (error) {
        if (error.toString() === 'Exception: E_ROW_NOT_FOUND: Row not found') {
          throw new NotFoundException(this.model.name)
        }

        throw error
      }
    })

    ModelQueryBuilder.macro('inactivate', async function (column: string = 'isActive') {
      const row = await this.firstOrNotFound()

      if (this.model) {
        row[column] = false
        await row.save()
      } else {
        throw new Error(`The column ${column} not exists in model ${this.model.name}`)
      }
    })

    ModelQueryBuilder.macro('activate', async function (column: string = 'isActive') {
      const row = await this.firstOrNotFound()

      if (this.model) {
        row[column] = true
        await row.save()
      } else {
        throw new Error(`The column ${column} not exists in model ${this.model.name}`)
      }
    })
  }
}
