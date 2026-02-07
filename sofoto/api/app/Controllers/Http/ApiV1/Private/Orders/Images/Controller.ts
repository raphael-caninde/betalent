import { S3Driver } from '@bemobile-tech/drive-s3/build/src/Drivers/S3'
import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Order from 'App/Models/Order'
import { tinyIntToBoolean } from 'App/Utils/Formatters'
import { OrderIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const {
      params: { orderId },
    } = await request.validate(OrderIdParamsValidator)

    const order = await Order.query()
      .preload('images', (query) => {
        query.pivotColumns(['pack_discount', 'treated_link'])
      })
      .where('id', orderId)
      .firstOrNotFound()

    const imagesFormatted: Array<{
      id: number
      previewLink: string
      packDiscount: boolean
      treatedLink: string | null
      takenAt: string
      code: string
    }> = []

    for await (const image of order.images) {
      imagesFormatted.push({
        id: image.id,
        previewLink: image.previewLink,
        packDiscount: tinyIntToBoolean(image.$extras.pivot_pack_discount as number),
        treatedLink: image.$extras.pivot_treated_link
          ? await (Drive.use('treated') as S3Driver).getSignedUrl(image.$extras.pivot_treated_link)
          : null,
        takenAt: image.takenAt.toFormat('yyyy-MM-dd'),
        code: image.code,
      })
    }

    return response.ok(imagesFormatted)
  }
}
