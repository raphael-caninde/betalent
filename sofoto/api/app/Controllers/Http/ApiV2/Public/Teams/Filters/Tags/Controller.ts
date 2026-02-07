import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { DateTime } from 'luxon'

import Tag from 'App/Models/Tag'
import { IndexValidator } from 'App/Validators/ApiV2/Public/Tags/Validator'
import { TeamSlugParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ response, request }: HttpContextContract) {
    const { date, tags } = await request.validate(IndexValidator)
    const {
      params: { teamSlug },
    } = await request.validate(TeamSlugParamsValidator)
    const queryMainTypes = Tag.query()
      .preload('children', (builder) => {
        builder.if(date, (builder) =>
          builder.whereHas('images', (builderImages) =>
            builderImages
              .whereHas('event', (builder) =>
                builder.where(
                  'occurredAt',
                  DateTime.fromFormat(date!, 'dd/MM/yyyy').toFormat('yyyy-MM-dd')
                )
              )
              .if(tags?.length, (builder) =>
                tags!.forEach((tag) => {
                  builder.whereHas('tags', (builder) => {
                    builder.where('id', tag)
                  })
                })
              )
          )
        )
      })
      .where('type', 'mainType')
      .whereHas('team', (builder) => builder.where('slug', teamSlug))

    const queryGenerics = Tag.query()
      .if(date && tags?.length, (builder) =>
        builder.whereHas('images', (builderImages) =>
          builderImages
            .whereHas('event', (builder) =>
              builder.where(
                'occurredAt',
                DateTime.fromFormat(date!, 'dd/MM/yyyy').toFormat('yyyy-MM-dd')
              )
            )
            .if(tags?.length, (builder) =>
              tags!.forEach((tag) => {
                builder.whereHas('tags', (builder) => {
                  builder.where('id', tag)
                })
              })
            )
        )
      )
      .where('type', 'generic')
      .whereHas('team', (builder) => builder.where('slug', teamSlug))

    const [mainTypes, generics] = await Promise.all([queryMainTypes, queryGenerics])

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
    })
  }
}
