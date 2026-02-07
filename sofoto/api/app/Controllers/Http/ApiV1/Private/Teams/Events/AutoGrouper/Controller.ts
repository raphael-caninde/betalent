import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { DateTime } from 'luxon'
import { v4 as uuidv4 } from 'uuid'

import Image from 'App/Models/Image'
import { arraysEqual } from 'App/Utils/CompareArrays'
import { StoreValidator } from 'App/Validators/ApiV1/Private/Teams/Events/AutoGrouper/Validator'
import { EventIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async store({ request, response }: HttpContextContract) {
    const {
      endTime,
      tags,
      startTime,
      userId,
      groupSize,
      maxPhotoInterval,
      maxPhotographerInterval,
    } = await request.validate(StoreValidator)
    const {
      params: { eventId },
    } = await request.validate(EventIdParamsValidator)

    const imagesToGroup = await Image.query()
      .where('eventId', eventId)
      .whereNull('group')
      .preload('tags', (query) => {
        query.select(['id', 'type', 'title', 'parentId'])
      })
      .if(tags?.length, (builder) => {
        tags?.forEach((tag) => {
          builder.joinRaw(
            `INNER JOIN tag_images tags_${tag} ON tags_${tag}.image_id = images.id AND tags_${tag}.tag_id = ${tag}`
          )
        })
      })
      .whereRaw(`TIME(images.taken_at) BETWEEN '${startTime}' AND '${endTime}'`)
      .orderBy('images.taken_at', 'asc')

    let groups: {
      [key: string]: Array<{
        imageId: number
        code: string
        ownerId: number
        tags: Array<{ id: number; type: string; title: string; parentId?: number }>
        takenAt: DateTime
      }>
    } = {}

    const anchorPhotographerImages = imagesToGroup.filter((image) => image.ownerId === userId)

    for (const image of anchorPhotographerImages) {
      let foundGroup = false
      const imageTags = image.tags.map((tag) => ({
        id: tag.id,
        type: tag.type,
        title: tag.title,
        parentId: tag.parentId,
      }))

      for (const [groupId, groupImages] of Object.entries(groups)) {
        if (groupImages.length >= groupSize) continue

        const firstImage = groupImages[0]
        const timeDiff = image.takenAt.diff(firstImage.takenAt, 'seconds').toObject()

        if (
          arraysEqual(
            firstImage.tags.map((tag) => tag.id),
            image.tags.map((tag) => tag.id)
          ) &&
          (timeDiff.seconds ?? 0) >= 0 &&
          Math.abs(timeDiff.seconds ?? 0) <= maxPhotoInterval
        ) {
          groups[groupId].push({
            imageId: image.id,
            code: image.code,
            ownerId: image.ownerId,
            tags: imageTags,
            takenAt: image.takenAt,
          })
          foundGroup = true
          break
        }
      }

      if (!foundGroup) {
        const newGroupId = uuidv4()

        groups[newGroupId] = [
          {
            imageId: image.id,
            code: image.code,
            ownerId: image.ownerId,
            tags: imageTags,
            takenAt: image.takenAt,
          },
        ]
      }
    }

    const otherPhotographersImages = imagesToGroup.filter((image) => image.ownerId !== userId)

    for (const image of otherPhotographersImages) {
      const imageTags = image.tags.map((tag) => ({
        id: tag.id,
        type: tag.type,
        title: tag.title,
        parentId: tag.parentId,
      }))

      for (const [groupId, groupImages] of Object.entries(groups)) {
        const firstGroupImage = groupImages[0]
        const firstOtherImage = groupImages.filter((img) => img.ownerId !== userId)[0]

        const timeFromFirst = image.takenAt.diff(firstGroupImage.takenAt, 'seconds').toObject()
        const timeFromLast = firstOtherImage
          ? image.takenAt.diff(firstOtherImage.takenAt, 'seconds').toObject()
          : { seconds: 0 }

        if (
          (timeFromFirst.seconds ?? 0) >= 0 &&
          (timeFromLast.seconds ?? 0) >= 0 &&
          Math.abs(timeFromFirst.seconds ?? 0) <= maxPhotographerInterval &&
          Math.abs(timeFromLast.seconds ?? 0) <= maxPhotoInterval &&
          arraysEqual(
            firstGroupImage.tags.map((tag) => tag.id),
            image.tags.map((tag) => tag.id)
          )
        ) {
          groups[groupId].push({
            imageId: image.id,
            code: image.code,
            ownerId: image.ownerId,
            tags: imageTags,
            takenAt: image.takenAt,
          })
          break
        }
      }
    }

    for await (const [groupId, images] of Object.entries(groups)) {
      if (images.length < 2 || images.length !== groupSize) continue

      for await (const image of images) {
        await Image.query().where('id', image.imageId).update({
          group: groupId,
        })
      }
    }

    return response.noContent()
  }
}
