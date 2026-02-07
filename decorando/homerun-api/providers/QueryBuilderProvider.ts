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
  }
}
