import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Event from 'App/Models/Event'
import { IndexValidator } from 'App/Validators/ApiV1/Private/Filters/Events/Validator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { teamId = 'all' } = await request.validate(IndexValidator)
    const events = await Event.query()
      .if(teamId !== 'all', (builder) => builder.where('teamId', teamId))
      .orderBy('occurredAt', 'desc')

    return response.ok(
      events.map(({ id, title, occurredAt }) => ({
        id,
        title: `${title} (${occurredAt.toFormat('dd/MM/yyyy')})`,
      }))
    )
  }
}
