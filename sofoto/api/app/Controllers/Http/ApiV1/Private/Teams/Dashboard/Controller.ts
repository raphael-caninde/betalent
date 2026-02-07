import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Event from 'App/Models/Event'
import Image from 'App/Models/Image'
import { TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, bouncer, response }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const totalEvents = await Event.query().where('teamId', teamId).count('* as total')
    const totalImages = await Image.query()
      .whereHas('owner', (builder) => {
        builder.where('teamId', teamId)
      })
      .count('* as total')

    return response.ok({
      totalEvents: totalEvents[0].$extras.total,
      totalImages: totalImages[0].$extras.total,
    })
  }
}
