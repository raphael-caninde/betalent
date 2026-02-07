import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import { invalidateCache } from 'App/Utils/Cloudfront'
import { EventIdParamsValidator, TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async store({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { eventId },
    } = await request.validate(EventIdParamsValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    await invalidateCache(`/event_${eventId}/*`)

    return response.noContent()
  }
}
