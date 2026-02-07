import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'

import Image from 'App/Models/Image'
import { IndexValidator } from 'App/Validators/ApiV1/Private/Team/ImageGroup/Validator'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'
import { TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ bouncer, request, response }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)
    const { eventId, tags } = await request.validate(IndexValidator)
    const { page = 1, perPage = 10 } = await request.validate(PaginatorValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const groups = await Image.query()
      .select(
        Database.raw(
          'images.group, images.event_id as eventId, GROUP_CONCAT(images.id) as imagesId,GROUP_CONCAT(images.preview_link) as images, GROUP_CONCAT(tag_images.tag_id) as imagesTags'
        )
      )
      .leftJoin('tag_images', 'images.id', 'tag_images.image_id')
      .whereHas('owner', (builder) => builder.where('teamId', teamId))
      .if(tags?.length, (builder) =>
        tags!.forEach((tag) => {
          builder.whereHas('tags', (builder) => {
            builder.where('id', tag)
          })
        })
      )
      .if(eventId, (builder) => builder.where('eventId', eventId!))
      .whereNotNull('group')
      .groupBy('images.group')
      .groupBy('images.event_id')
      .paginate(page, Number(perPage))
    const groupsFormatted = groups.all().map((group, index) => {
      const groupTags = group.$extras.imagesTags?.split(',')
      const images = group.$extras.images.split(',')
      const imagesId = group.$extras.imagesId.split(',')

      return {
        groupId: page === 1 ? index + 1 : index + 1 + (page - 1) * Number(perPage),
        group: group.group,
        eventId: group.$extras.eventId,
        images: images.filter((image, index) => images.indexOf(image) === index),
        imagesId: imagesId.filter((image, index) => imagesId.indexOf(image) === index),
        divergentTag:
          groupTags?.filter((tag) => groupTags.indexOf(tag) === groupTags.lastIndexOf(tag))
            .length >= 1 &&
          imagesId.filter((image, index) => imagesId.indexOf(image) === index).length > 1,
        tags: groupTags,
      }
    })

    response.ok({
      data: groupsFormatted.sort((a, b) => Number(a.divergentTag) - Number(b.divergentTag)),
      meta: groups.getMeta(),
    })
  }
}
