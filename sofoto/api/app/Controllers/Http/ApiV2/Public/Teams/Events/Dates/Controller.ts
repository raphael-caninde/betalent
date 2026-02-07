import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Event from 'App/Models/Event'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'
import { TeamSlugParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { page = 1, perPage = 1000 } = await request.validate(PaginatorValidator)
    const {
      params: { teamSlug },
    } = await request.validate(TeamSlugParamsValidator)

    const events = await Event.query()
      .whereHas('team', (builder) => {
        builder.where('slug', teamSlug)
      })
      .where('isPublished', true)
      .orderBy('occurredAt', 'desc')
      .paginate(page, Number(perPage))

    const dates = events.all().map((event) => {
      return event.occurredAt.toFormat('dd/MM/yyyy')
    })

    return response.ok(dates.filter((date, index) => dates.indexOf(date) === index))
  }
}
