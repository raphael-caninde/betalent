import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import User from 'App/Models/User'
import { EventIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const {
      params: { eventId },
    } = await request.validate(EventIdParamsValidator)

    const owners = await User.query()
      .select('id', 'name')
      .whereHas('images', (builder) => builder.where('eventId', eventId))

    return response.ok(owners)
  }
}
