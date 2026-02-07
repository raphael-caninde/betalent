import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { LibraryFileTemporaryStoreValidator } from 'App/Validators/libraries/LibraryValidator'

export default class LibraryFileTemporariesController {
  public async store({ request, response }: HttpContextContract) {
    const { pdf } = await request.validate(LibraryFileTemporaryStoreValidator)
    const pdfsArray = pdf.map((file) => {
      const name = file.clientName
      file.moveToDisk('/', { name: name }, 'temp')

      return {
        fileName: name,
      }
    })

    response.created({ pdfsArray })
  }
}
