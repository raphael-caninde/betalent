import { S3Driver } from '@bemobile-tech/drive-s3/build/src/Drivers/S3'
import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import OrderImage from 'App/Models/OrderImage'
import { IdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async show({ request, response }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)

    try {
      const order = await OrderImage.query()
        .where('image_id', id)
        .whereNotNull('treated_link')
        .firstOrNotFound()

      const link = order.treatedLink

      const imageLink = await (Drive.use('treated') as S3Driver).getSignedUrl(link as string)

      return response.ok(imageLink)
    } catch (error) {
      throw new Error(error)
    }
  }
}
