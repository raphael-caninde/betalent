import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import ImportClientDatum from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import Client from 'App/Models/Client'
import { StoreValidator } from 'App/Validators/TrackingMigration/Validator'

export default class TrackingMigrationsController {
  public async store({ request, response }: HttpContextContract) {
    const { token } = await request.validate(StoreValidator)

    const client = await Client.query().where('token_migration', token).firstOrNotFound()

    await client.related('trackingLogs').create({
      action: 'emailClicked',
    })

    Bull.add(new ImportClientDatum().key, {
      clientEmail: client.email,
    })

    await client.merge({ tokenMigration: null }).save()

    return response.noContent()
  }
}
