import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import BadRequestException from 'App/Exceptions/BadRequestException'
import Image from 'App/Models/Image'
import {
  IndexValidator,
  StoreValidator,
} from 'App/Validators/ApiV1/Private/Team/Event/Image/Validator'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'
import {
  EventIdParamsValidator,
  IdParamsValidator,
  TeamIdParamsValidator,
} from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, bouncer }: HttpContextContract) {
    const { page = 1, perPage = 10 } = await request.validate(PaginatorValidator)
    const {
      tags,
      groupFilter = 'all',
      ownerFilter,
      noTagsFilter,
      finalHour,
      initialHour,
      minConfidence,
      maxConfidence,
      status,
    } = await request.validate(IndexValidator)
    const {
      params: { eventId },
    } = await request.validate(EventIdParamsValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const events = await Image.query()
      .where('eventId', eventId)
      .preload('owner')
      .preload('tags')
      .if(
        !noTagsFilter,
        (builderInverse) =>
          builderInverse.if(tags, (builderTag) =>
            builderTag.whereHas('tags', (builder) =>
              builder
                .where((builderWhere) =>
                  tags!.forEach((tag) => {
                    builderWhere.orWhere('tags.id', tag)
                  })
                )
                .count('* as total')
                .groupBy('image_id')
                .having('total', '=', tags!.length)
            )
          ),
        (builderInverse) =>
          builderInverse.whereDoesntHave('tags', (builder) => {
            builder
          })
      )
      .if(groupFilter === 'withGroups', (builder) => builder.whereNotNull('group'))
      .if(groupFilter === 'withoutGroups', (builder) => builder.whereNull('group'))
      .if(ownerFilter, (builder) =>
        builder.whereHas('owner', (builderOwner) => builderOwner.where('id', ownerFilter!))
      )
      .if(initialHour, (builder) =>
        builder.whereRaw(`DATE_FORMAT(taken_at, "%H:%i") >= '${initialHour!}'`)
      )
      .if(finalHour, (builder) =>
        builder.whereRaw(`DATE_FORMAT(taken_at, "%H:%i") <= '${finalHour!}'`)
      )
      .if(minConfidence, (builder) => builder.where('confidence', '>=', minConfidence!))
      .if(maxConfidence, (builder) => builder.where('confidence', '<=', maxConfidence!))
      .if(status, (builder) => builder.where('status', status!))
      .orderBy('takenAt', 'asc')
      .paginate(page, Number(Number(perPage)))

    return response.ok({
      data: events
        .all()
        .map(
          ({
            id,
            previewLink,
            takenAt,
            code,
            group,
            status,
            confidence,
            aiTags,
            owner: { name, id: ownerId },
            tags,
          }) => ({
            id,
            previewLink,
            code,
            takenAt,
            group,
            status,
            confidence,
            aiTags,
            owner: {
              name,
              id: ownerId,
            },
            tags: tags.map(({ id, title, type }) => ({ id, title, type })),
          })
        ),
      meta: events.getMeta(),
    })
  }

  public async store({ request, response, auth, bouncer }: HttpContextContract) {
    const { fileName, code, takenAt, tags } = await request.validate(StoreValidator)
    const {
      params: { eventId },
    } = await request.validate(EventIdParamsValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const user = auth.use('admin').user!

    if (!(await Drive.use('preview').exists(fileName))) {
      throw new BadRequestException('file do not exists on S3')
    }

    const image = await Image.create({
      previewLink: fileName,
      ownerId: user.id,
      eventId,
      code,
      takenAt,
    })

    await image
      .related('tags')
      .attach([tags.mainType, tags.subType, ...(tags.generic || [])].filterFalsy())

    return response.created()
  }

  public async destroy({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const idsQuery = request.input('ids')

    let idsToDelete: number[]

    if (idsQuery) {
      idsToDelete = idsQuery.split(',').map((id) => Number(id.trim()))
    } else {
      idsToDelete = [Number(id)]
    }

    const images = await Image.query().whereIn('id', idsToDelete).select(['id', 'previewLink'])

    if (images.length === 0) {
      throw new BadRequestException('No images found')
    }

    const deletePromises = images.map(async (image) => {
      if (await Drive.use('preview').exists(image.previewLink)) {
        await Drive.use('preview').delete(image.previewLink)
      }
    })

    await Promise.all(deletePromises)

    await Image.query().whereIn('id', idsToDelete).delete()

    return response.noContent()
  }
}
