import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import ImportClientDatum from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import { ImportClientDataValidator } from 'App/Validators/clients/ImportClientDataValidator'

export default class ImportClientDataController {
  public async store({ response, request }: HttpContextContract) {
    const { clientId, clientEmail, table } = await request.validate(ImportClientDataValidator)

    if (!clientId && !clientEmail) {
      return response.abort({ message: 'ID or Email needed!' })
    }

    Bull.add(new ImportClientDatum().key, {
      oldClientId: clientId,
      clientEmail: clientEmail,
      table,
    })

    return response.ok({ message: 'Client data transfer on queue!' })
  }
}
