import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Event from 'App/Models/Event'
import Validator from 'App/Validators/ApiV1/Private/Team/Event/Publish/Validator'
import { EventIdParamsValidator, TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async store({ request, response, bouncer }: HttpContextContract) {
    const { isPublished } = await request.validate(Validator)
    const {
      params: { eventId },
    } = await request.validate(EventIdParamsValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const event = await Event.query().where('id', eventId).firstOrNotFound()

    await event.merge({ isPublished }).save()

    return response.noContent()
  }
}
