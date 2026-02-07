import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { DateTime } from 'luxon'

import Event from 'App/Models/Event'
import Image from 'App/Models/Image'
import User from 'App/Models/User'
import { IndexValidator } from 'App/Validators/ApiV2/Public/Cameras/Validator'
import { TeamSlugParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ response, request }: HttpContextContract) {
    const { eventDate } = await request.validate(IndexValidator)
    const {
      params: { teamSlug },
    } = await request.validate(TeamSlugParamsValidator)

    const [events, users] = await Promise.all([
      Event.query()
        .select('id')
        .where('occurredAt', DateTime.fromFormat(eventDate, 'yyyy-MM-dd').toSQLDate()!),
      User.query()
        .select('id')
        .whereNotNull('camera')
        .whereHas('team', (builder) => builder.where('slug', teamSlug)),
    ])

    if (!events.length || !users.length) {
      return response.ok({
        cameras: [],
      })
    }

    const cameras = await Image.query()
      .whereIn(
        'eventId',
        events.map(({ id }) => id)
      )
      .whereIn(
        'ownerId',
        users.map(({ id }) => id)
      )
      .preload('owner', (builder) => builder.select('id', 'camera as name'))
      .distinct('ownerId')
      .groupBy('ownerId')

    return response.ok({
      cameras: cameras.map(({ owner }) => owner),
    })
  }
}
