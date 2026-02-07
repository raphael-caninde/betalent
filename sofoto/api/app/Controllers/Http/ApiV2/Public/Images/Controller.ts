import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Image from 'App/Models/Image'
import Pricing from 'App/Models/Pricing'
import { PricingCalculator } from 'App/Utils/PricingCalculator'
import { IndexValidator } from 'App/Validators/ApiV2/Public/Images/Validator'
import TeamSlugValidator from 'App/Validators/ApiV2/TeamSlugValidator'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'
import { IdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { ocurredAt, tags, code, event } = await request.validate(IndexValidator)
    const { perPage = 10, page = 1 } = await request.validate(PaginatorValidator)

    const images = await Image.query()
      .preload('owner')
      .preload('tags')
      .whereHas('event', (builder) => builder.where('isPublished', true))
      .if(code, (builder) => builder.whereILike('code', `%${code}`))
      .if(tags?.length, (builder) =>
        tags!.forEach((tag) => {
          builder.whereHas('tags', (builder) => {
            builder.where('id', tag)
          })
        })
      )
      .if(event, (builder) => builder.where('eventId', event!))
      .if(ocurredAt, (dateBuilder) => dateBuilder.where(`ocurredAt`, ocurredAt!.toSQLDate()!))
      .orderBy('takenAt', 'asc')
      .paginate(page, Number(perPage))

    return response.ok({
      data: images
        .all()
        .map(({ id, previewLink, takenAt, code, group, owner: { name, id: ownerId }, tags }) => ({
          id,
          previewLink,
          code,
          takenAt,
          group,
          owner: {
            name,
            id: ownerId,
          },
          tags: tags.map(({ id, title, type }) => ({ id, title, type })),
        })),
      meta: images.getMeta(),
    })
  }

  public async show({ request, response }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)
    const { teamSlug } = await request.validate(TeamSlugValidator)

    const image = await Image.query()
      .preload('owner')
      .preload('tags')
      .where('id', id)
      .firstOrNotFound()

    const ownerTeamId = image.owner.teamId

    const pricing = await Pricing.query()
      .whereHas('team', (builder) => builder.where('slug', teamSlug).andWhere('id', ownerTeamId))
      .firstOrNotFound()

    const calculator = new PricingCalculator(pricing)
    const comboImages = image.group && (await Image.query().where('group', image.group))

    const imagePrice = calculator.getGroupPrice(1, image.takenAt.toJSDate())

    const comboPrice = comboImages
      ? calculator.getGroupPrice(comboImages.length, image.takenAt.toJSDate())
      : { price: 0 }

    return response.ok({
      image,
      imagePrice: imagePrice.price,
      comboShow: comboImages ? comboImages?.length > 1 : false,
      comboImages: {
        images: comboImages,
        totalComboValue: comboImages ? comboPrice?.price * comboImages.length : 0,
      },
      packImageIndividualValue: calculator.getGroupPrice(
        comboImages?.length || 0,
        image.takenAt.toJSDate()
      ),
    })
  }
}
