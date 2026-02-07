import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import ClassClient from 'App/Models/ClassClient'

import ClientClassValidator from 'App/Validators/clientclasses/ClientClassValidator'

export default class ClientClassesController {
  public async update({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const { expirationDate, registerDate, isRefunded, clientId } = await request.validate(
      ClientClassValidator
    )

    const clientClass = await ClassClient.query()
      .where('id', id)
      .andWhere('clientId', clientId)
      .firstOrNotFound()

    await clientClass
      .merge({
        expirationDate: expirationDate || clientClass.expirationDate,
        createdAt: registerDate || clientClass.createdAt,
        isRefunded: isRefunded !== undefined ? isRefunded : clientClass.isRefunded,
      })
      .save()

    return response.ok(clientClass)
  }

  public async destroy({ request, response }: HttpContextContract) {
    const { id } = request.params()
    const { clientId } = await request.validate(ClientClassValidator)
    await ClassClient.query().where('id', id).andWhere('clientId', clientId).delete()

    return response.noContent()
  }
}
