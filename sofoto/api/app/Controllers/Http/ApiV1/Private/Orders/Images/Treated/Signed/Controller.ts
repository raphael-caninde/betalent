import { S3Driver } from '@bemobile-tech/drive-s3/build/src/Drivers/S3'
import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import OrderImage from 'App/Models/OrderImage'
import IndexValidator from 'App/Validators/ApiV1/Private/Order/Image/Treated/Signed/Validator'
import { ImageIdParamsValidator, OrderIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { fileName } = await request.validate(IndexValidator)

    const {
      params: { orderId },
    } = await request.validate(OrderIdParamsValidator)
    const {
      params: { imageId },
    } = await request.validate(ImageIdParamsValidator)

    await OrderImage.query().where('orderId', orderId).where('imageId', imageId).firstOrNotFound()

    const url = await (Drive.use('treated') as S3Driver).putSignedUrl(fileName)

    return response.ok({ url })
  }
}
