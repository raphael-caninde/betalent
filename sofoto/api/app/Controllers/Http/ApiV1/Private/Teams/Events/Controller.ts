import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import randomstring from 'randomstring'

import Event, { EventTypes } from 'App/Models/Event'
import User from 'App/Models/User'
import { IndexValidator } from 'App/Validators/ApiV1/Private/Events/Validator'
import { StoreValidator, UpdateValidator } from 'App/Validators/ApiV1/Private/Team/Event/Validator'
import { IdParamsValidator, TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, bouncer, auth }: HttpContextContract) {
    const { team } = await request.validate(IndexValidator)
    const {
      params: { teamId },
      notPublished,
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const user = auth.user! as User

    const events = await Event.query()
      .if(user.role !== 'master', (builder) => builder.where('teamId', teamId))
      .if(user.role === 'master' && team, (builder) => builder.where('teamId', team!))
      .preload('team')
      .if(
        notPublished,
        (builder) => builder.where('isPublished', false).orderBy('occurredAt', 'desc').limit(10),
        (builder) => builder.orderBy('occurredAt')
      )

    return response.ok(
      events.map(({ id, title, team: { name }, occurredAt: start, type }) => ({
        id,
        title: `${title} - ${name}`,
        type,
        start,
        startFormatted: start.toFormat('dd/MM/yyyy'),
        end: start.endOf('day'),
      }))
    )
  }

  public async store({ request, response, bouncer }: HttpContextContract) {
    const {
      title,
      occurredAt,
      eventAddress,
      eventBanner,
      eventStart,
      eventEnd,
      eventId,
      type,
      teamId: masterTeamIdChoice,
    } = await request.validate(StoreValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const bannerName = `${randomstring.generate(40)}.jpeg`

    await eventBanner?.moveToDisk('', { name: bannerName }, 'profile')

    await Event.create({
      teamId: masterTeamIdChoice ? Number(masterTeamIdChoice) : Number(teamId),
      title,
      occurredAt,
      eventStart,
      eventEnd,
      eventId,
      type: type as EventTypes,
      eventBanner: eventBanner ? bannerName : null,
      eventAddress,
    })

    response.created()
  }

  public async show({ request, response, bouncer, auth }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)
    const user = auth.user as User

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const {
      title,
      occurredAt,
      team,
      eventStart,
      eventEnd,
      eventBanner,
      isPublished,
      eventId,
      type,
      eventAddress,
      slug,
      $extras: { uploads },
    } = await Event.query()
      .withCount('images', (builder) => builder.as('uploads'))
      .preload('team')
      .if(user.role !== 'master', (builder) => builder.where('team_id', teamId))
      .where('id', id)
      .firstOrNotFound()

    const bannerUrl = eventBanner ? await Drive.use('profile').getSignedUrl(eventBanner) : ''

    return response.ok({
      title,
      teamId: team.id,
      eventId,
      slug,
      type,
      occurredAt,
      isPublished,
      uploads,
      eventEnd,
      bannerUrl,
      eventStart,
      eventAddress,
    })
  }

  public async update({ request, response, bouncer }: HttpContextContract) {
    const { title, occurredAt, eventAddress, type, eventId, eventBanner, eventStart, eventEnd } =
      await request.validate(UpdateValidator)
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const event = await Event.query().where('id', id).firstOrNotFound()

    if (eventBanner) {
      const bannerName = `${randomstring.generate(40)}.jpeg`

      eventBanner?.moveToDisk('', { name: bannerName }, 'profile')

      await event
        .merge({
          title,
          eventId,
          type: type as EventTypes,
          occurredAt,
          eventAddress,
          eventEnd,
          eventStart,
          eventBanner: bannerName,
        })
        .save()

      return response.noContent()
    }

    await event
      .merge({
        title,
        eventId,
        type: type as EventTypes,
        occurredAt,
        eventAddress,
        eventEnd,
        eventStart,
      })
      .save()

    return response.noContent()
  }

  public async destroy({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    await Event.query().where('id', id).delete()

    return response.noContent()
  }
}
