import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import { DateTime } from 'luxon'

import Image from 'App/Models/Image'
import Pricing from 'App/Models/Pricing'
import { ComboValue } from 'App/Utils/ComboValue'
import { PricingCalculator } from 'App/Utils/PricingCalculator'
import IndexValidator from 'App/Validators/ApiV2/Public/Teams/Images/Validator'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'
import { IdParamsValidator, TeamSlugParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { page = 1, perPage = 10 } = await request.validate(PaginatorValidator)
    const { tags, code, date, cameras, startTime } = await request.validate(IndexValidator)
    const {
      params: { teamSlug },
    } = await request.validate(TeamSlugParamsValidator)
    const images = await Image.query()
      .select('images.*', 'users.name', 'users.id as ownerId')
      .if(tags?.length, (builder) => {
        tags?.forEach((tag) => {
          builder.joinRaw(
            `INNER JOIN tag_images tags_${tag} ON tags_${tag}.image_id = images.id AND tags_${tag}.tag_id = ${tag}`
          )
        })
      })
      .joinRaw(`INNER JOIN events ON events.id = images.event_id AND events.is_published = true`)
      .innerJoin('users', 'users.id', 'images.owner_id')
      .innerJoin('teams', 'teams.id', 'users.team_id')
      .where('teams.slug', teamSlug)
      .if(code, (builder) => builder.whereILike('code', `%${code}%`))
      .if(date, (builder) =>
        builder.where('events.occurred_at', DateTime.fromFormat(date!, 'dd/MM/yyyy').toSQLDate()!)
      )
      .if(cameras?.length, (builder) => builder.whereIn('users.id', cameras!))
      .if(startTime, (builder) => builder.where(Database.raw('TIME(taken_at) > ?', [startTime!])))
      .orderBy('takenAt', 'asc')
      .paginate(page, Number(perPage))

    return response.ok({
      data: images
        .all()
        .map(({ id, previewLink, takenAt, code, group, $extras: { name, ownerId } }) => ({
          id,
          previewLink,
          code,
          group,
          takenAt,
          owner: {
            name,
            id: ownerId,
          },
        })),
      meta: images.getMeta(),
    })
  }

  public async show({ request, response }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)
    const {
      params: { teamSlug },
    } = await request.validate(TeamSlugParamsValidator)

    const image = await Image.query()
      .preload('owner')
      .preload('tags')
      .where('id', id)
      .firstOrNotFound()

    const pricing = await Pricing.query()
      .whereHas('team', (builder) => builder.where('slug', teamSlug))
      .firstOrNotFound()

    const comboImages = image.group && (await Image.query().where('group', image.group))
    const comboImageValue = ComboValue(
      pricing,
      comboImages?.length || 0, //provide fallback value 0
      image.takenAt.toFormat('yyyy-MM-dd')
    )
    const firstImageValue =
      -DateTime.fromISO(image.takenAt.toFormat('yyyy-MM-dd')).diffNow('months').get('month') >= 1
        ? pricing.thirtyDaysPrice
        : pricing.normalPrice

    const calculator = new PricingCalculator(pricing)
    const packImageIndividualValue = calculator.getGroupPrice(
      comboImages?.length || 0,
      image.takenAt.toJSDate()
    )

    return response.ok({
      image,
      imagePrice: firstImageValue,
      comboShow: comboImages ? comboImages?.length > 1 : false,
      comboImages: {
        images: comboImages,
        totalComboValue: comboImages
          ? (comboImages?.length - 1) * comboImageValue + firstImageValue
          : 0,
      },
      packImageIndividualValue,
    })
  }
}
