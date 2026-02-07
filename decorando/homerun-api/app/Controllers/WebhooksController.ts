import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import ClassClient from 'App/Models/ClassClient'
import Webhook from 'App/Models/Webhook'
import randomstring from 'randomstring'
import Bull from '@ioc:Rocketseat/Bull'
import PurchaseApproved from 'App/Jobs/Webhooks/PurchaseApproved'
import ClassCode from 'App/Models/ClassCode'

export default class WebhooksController {
  public async purchaseApproved({ request, response }: HttpContextContract) {
    const webhookCode = randomstring.generate(40)
    try {
      const data = request.body().data

      await Webhook.create({
        data: 'New Purchase',
        webhook: 'purchase-approved',
        webhookCode: webhookCode,
      })

      Bull.add(new PurchaseApproved().key, {
        data,
        webhookCode,
      })
    } catch (error) {
      await Webhook.create({
        data: error,
        webhook: 'purchase-approved',
        webhookCode: webhookCode,
      })
      return response.badRequest('Failed')
    }

    return response.ok('Success')
  }

  public async purchaseRefunded({ request, response }: HttpContextContract) {
    let data = request.body().data

    const classData = await ClassCode.query()
      .whereLike('code', `%${data.purchase.offer.code}%`)
      .firstOrNotFound()

    let client = await Client.query().where('email', data.buyer.email).firstOrNotFound()

    await ClassClient.query()
      .where('classId', classData.classId)
      .where('clientId', client.id)
      .update({
        isCanceled: true,
        cancellationReason: 'refunded',
        isRefunded: true,
      })

    return response.status(200).send({ message: 'ok' })
  }

  public async purchaseProtested({ request, response }: HttpContextContract) {
    let data = request.body().data

    const classData = await ClassCode.query()
      .whereLike('code', `%${data.purchase.offer.code}%`)
      .firstOrNotFound()

    let client = await Client.query().where('email', data.buyer.email).firstOrNotFound()

    await ClassClient.query()
      .where('classId', classData.classId)
      .where('clientId', client.id)
      .update({
        isCanceled: true,
        cancellationReason: 'protested',
      })

    return response.status(200).send({ message: 'ok' })
  }

  public async purchaseChargeback({ request, response }: HttpContextContract) {
    let data = request.body().data

    const classData = await ClassCode.query()
      .whereLike('code', `%${data.purchase.offer.code}%`)
      .firstOrNotFound()

    let client = await Client.query().where('email', data.buyer.email).firstOrNotFound()

    await ClassClient.query()
      .where('classId', classData.classId)
      .where('clientId', client.id)
      .update({
        isCanceled: true,
        cancellationReason: 'chargeback',
      })

    return response.status(200).send({ message: 'ok' })
  }

  //Disable to not cancel any class in this status
  public async purchaseDelayed({ response }: HttpContextContract) {
    // let data = request.body().data

    // const classData = await ClassCode.query()
    //   .whereLike('code', `%${data.purchase.offer.code}%`)
    //   .firstOrNotFound()

    // let client = await Client.query().where('email', data.buyer.email).firstOrNotFound()

    // await ClassClient.query()
    //   .where('classId', classData.classId)
    //   .where('clientId', client.id)
    //   .update({
    // isCanceled: true,
    // cancellationReason: 'delayed',
    // })

    return response.status(200).send({ message: 'ok' })
  }
}
