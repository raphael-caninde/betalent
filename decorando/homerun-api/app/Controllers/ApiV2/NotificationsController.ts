import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import Notification from 'App/Models/Notification'

export default class NotificationsController {
  public async index({ response, auth }: HttpContextContract) {
    const user = auth.user as Client

    const notifications = await Notification.query()
      .preload('announcement')
      .whereNull('class_id')
      .orWhereHas('class', (classQuery) => {
        classQuery.whereHas('classClients', (classClientQuery) => {
          classClientQuery.where('client_id', user.id)
        })
      })
      .whereDoesntHave('clientsReaded', (readedQuery) => {
        readedQuery.where('client_id', user.id)
      })

    return response.ok({
      notifications: notifications,
    })
  }

  public async update({ request, response, auth }: HttpContextContract) {
    const { id } = request.params()
    const user = auth.user as Client

    const notification = await Notification.query()
      .preload('announcement')
      .where('id', id)
      .firstOrNotFound()

    notification?.related('clientsReaded').attach([user.id])

    return response.ok(notification)
  }
}
