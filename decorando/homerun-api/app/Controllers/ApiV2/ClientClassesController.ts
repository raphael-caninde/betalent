import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import ClassClient from 'App/Models/ClassClient'
import Client from 'App/Models/Client'
import { DateTime } from 'luxon'

export default class ClientClassesController {
  public async index({ response, auth }: HttpContextContract) {
    const client = auth.user as Client
    try {
      const favoriteCourses = await ClassClient.query()
        .where((builder) =>
          builder
            .where('expiration_date', '<=', DateTime.now().toFormat('yyyy-MM-dd'))
            .orWhere('is_lifetime', true)
        )
        .where('is_favorite', true)
        .where('client_id', client.id)
        .preload('class')

      const nonFavoriteCourses = await ClassClient.query()
        .where((builder) =>
          builder
            .where('expiration_date', '<=', DateTime.now().toFormat('yyyy-MM-dd'))
            .orWhere('is_lifetime', true)
        )
        .where('client_id', client.id)
        .where('is_favorite', false)
        .preload('class')

      return response.ok({ favoriteCourses, nonFavoriteCourses })
    } catch (error) {
      return response.status(500).send({ message: 'Ocorreu um erro interno no servidor' })
    }
  }
}
