import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { MercadoPagoConfig, Payment } from 'mercadopago'

import Order from 'App/Models/Order'
import TeamMercadopagoToken from 'App/Models/TeamMercadopagoToken'
import { OrderIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const {
      params: { orderId },
    } = await request.validate(OrderIdParamsValidator)

    const order = await Order.query().where('id', orderId).firstOrNotFound()
    let qrCode = order.qrCode

    if (!qrCode) {
      const mercadoPagoToken = await TeamMercadopagoToken.query()
        .where('team_id', order.teamId)
        .firstOrNotFound()
      const mercadoPagoClient = new MercadoPagoConfig({ accessToken: mercadoPagoToken.accessToken })
      const paymentConfig = new Payment(mercadoPagoClient)
      const payment = await paymentConfig.get({ id: order.transactionId })

      qrCode = payment.point_of_interaction!.transaction_data!.qr_code!
    }

    return response.ok({
      qrCode,
      orderId: order.id,
      orderValue: order.value,
      orderDate: order.createdAt,
    })
  }
}
