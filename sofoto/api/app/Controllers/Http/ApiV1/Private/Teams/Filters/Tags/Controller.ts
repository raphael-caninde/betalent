import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Tag from 'App/Models/Tag'
import User from 'App/Models/User'
import { IndexValidator } from 'App/Validators/ApiV1/Private/Teams/Filters/Tags/Validator'
import { TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ response, request, auth }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)
    const user = auth.user as User
    const { eventId } = await request.validate(IndexValidator)

    const queryMainTypes = Tag.query()
      .preload('children')
      .where('type', 'mainType')
      .if(
        user.role !== 'master' || !eventId,
        (builder) => builder.whereHas('team', (builderTeam) => builderTeam.where('id', teamId)),
        (builder) =>
          builder.whereHas('team', (builderTeam) =>
            builderTeam.whereHas('events', (builderEvent) => builderEvent.where('id', eventId!))
          )
      )

    const queryGenerics = Tag.query()
      .where('type', 'generic')
      .if(
        user.role !== 'master' || !eventId,
        (builder) => builder.whereHas('team', (builderTeam) => builderTeam.where('id', teamId)),
        (builder) =>
          builder.whereHas('team', (builderTeam) =>
            builderTeam.whereHas('events', (builderEvent) => builderEvent.where('id', eventId!))
          )
      )
    const queryColors = Tag.query()
      .where('type', 'color')
      .if(
        user.role !== 'master' || !eventId,
        (builder) => builder.whereHas('team', (builderTeam) => builderTeam.where('id', teamId)),
        (builder) =>
          builder.whereHas('team', (builderTeam) =>
            builderTeam.whereHas('events', (builderEvent) => builderEvent.where('id', eventId!))
          )
      )

    const [mainTypes, generics, colors] = await Promise.all([
      queryMainTypes,
      queryGenerics,
      queryColors,
    ])

    return response.ok({
      mainTypes: mainTypes.map(({ id, title, children }) => ({
        id,
        title,
        subTypes: children.map(({ id, title }) => ({ id, title })),
      })),
      generic: generics.map(({ id, title }) => ({
        id,
        title,
      })),
      color: colors.map(({ id, title }) => ({
        id,
        title,
      })),
    })
  }
}
