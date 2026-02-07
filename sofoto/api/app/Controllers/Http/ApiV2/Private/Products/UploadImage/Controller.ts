import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import { StoreValidator } from 'App/Validators/ApiV2/Private/Products/UploadImage/Validator'

export default class Controller {
  public async store({ request, response }: HttpContextContract) {
    const { image } = await request.validate(StoreValidator)

    image.moveToDisk('', { name: image.clientName }, 'localCart')

    return response.ok({ image: image.clientName })
  }
}
