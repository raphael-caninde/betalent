import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'

export default class ClassesController {
  public async index({ response, auth }: HttpContextContract) {
    const { id } = auth.user as Client

    const classes = await (
      await Client.query()
        .where('id', id)
        .preload('classes', (query) => {
          query
            .select('name', 'id')
            .where('expiration_date', '>', new Date())
            .where('is_canceled', false)
        })
        .firstOrNotFound()
    ).classes

    return response.ok(classes)
  }

  public async show({ response, auth, params }: HttpContextContract) {
    const client = auth.user as Client
    const { id } = params

    const classes = await (
      await Client.query()
        .where('id', client.id)
        .preload('classes', (query) => {
          query
            .select('name', 'id')
            .where('classes.id', id)
            .where('expiration_date', '>', new Date())
            .where('is_canceled', false)
            .preload('modules')
        })
        .firstOrNotFound()
    ).classes

    if (!classes) {
      return response.forbidden('No access to this class')
    }

    return response.ok(classes)
  }
}
