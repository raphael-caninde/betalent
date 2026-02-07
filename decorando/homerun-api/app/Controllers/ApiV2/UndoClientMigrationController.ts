import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import UnmigrateClient from 'App/Jobs/UnmigrateClient/UnmigrateClient'
import { ImportClientDataValidator } from 'App/Validators/clients/ImportClientDataValidator'

export default class UndoClientMigrationController {
  public async store({ response, request }: HttpContextContract) {
    const { clientId, clientEmail } = await request.validate(ImportClientDataValidator)

    if (!clientId && !clientEmail) {
      return response.abort({ message: 'ID or Email needed!' })
    }

    Bull.add(new UnmigrateClient().key, {
      oldClientId: clientId,
      clientEmail: clientEmail,
    })

    return response.ok({ message: 'Client data transfer on queue!' })
  }
}
