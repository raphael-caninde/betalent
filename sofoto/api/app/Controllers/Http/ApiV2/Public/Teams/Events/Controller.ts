import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { DateTime } from 'luxon'

import Event from 'App/Models/Event'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'
import { TeamSlugParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { page = 1, perPage = 1000, date, search } = await request.validate(PaginatorValidator)
    const {
      params: { teamSlug },
    } = await request.validate(TeamSlugParamsValidator)

    const events = await Event.query()
      .whereHas('team', (builder) => {
        builder.where('slug', teamSlug)
      })
      .if(date, (builder) =>
        builder.where('occurredAt', DateTime.fromFormat(date!, 'dd/MM/yyyy').toFormat('yyyy-MM-dd'))
      )
      .if(search, (builder) => builder.whereLike('title', `%${search}%`))
      .orderBy('occurredAt', 'desc')
      .paginate(page, Number(perPage))

    let formattedEvents: Array<{}> = []

    for await (const {
      slug,
      eventAddress,
      eventBanner,
      eventEnd,
      eventStart,
      teamId,
      occurredAt,
      title,
      id,
      isPublished,
    } of events) {
      if (!isPublished && occurredAt < DateTime.now()) {
        continue
      }

      const bannerUrl = eventBanner
        ? `https://so-foto-profile.s3.us-east-2.amazonaws.com/${eventBanner}`
        : null

      formattedEvents.push({
        slug,
        eventAddress,
        eventEnd,
        eventStart,
        teamId,
        title,
        occurredAt,
        eventId: id,
        bannerUrl,
        isPublished,
      })
    }

    return response.ok({ formattedEvents, meta: events.getMeta() })
  }
}
