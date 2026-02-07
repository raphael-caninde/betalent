import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import StatusMigration from 'App/Models/StatusMigration'
import StatusMigrationValidator from 'App/Validators/StatusMigration/StatusMigrationValidator'

export default class StatusMigrationsController {
  public async index({ request, response }: HttpContextContract) {
    const { page, limit } = await request.validate(StatusMigrationValidator)

    const statusMigrations = await StatusMigration.query().preload('client').paginate(page, limit)

    return response.ok(statusMigrations)
  }
}
