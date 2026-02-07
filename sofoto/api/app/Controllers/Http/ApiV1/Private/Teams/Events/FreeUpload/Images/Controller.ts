import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import iconv from 'iconv-lite'

import BadRequestException from 'App/Exceptions/BadRequestException'
import QueueImage from 'App/Jobs/QueueImages/QueueImages'
import Image from 'App/Models/Image'
import Tag from 'App/Models/Tag'
import { FreeValidator } from 'App/Validators/ApiV1/Private/Teams/FreeUpload/Images/Validator'
import { EventIdParamsValidator, TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async store({ request, response, auth, bouncer }: HttpContextContract) {
    const { fileName, code, takenAt, tags, tagsToUpdate, status, ownerId, withTags } =
      await request.validate(FreeValidator)

    const {
      params: { eventId },
    } = await request.validate(EventIdParamsValidator)

    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    const formatFileName = `event_${eventId}/${fileName}`

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))
    const user = auth.use('admin').user!

    if (!(await Drive.use('preview').exists(formatFileName))) {
      throw new BadRequestException(`file do not exists on S3 - ${fileName}`)
    }

    let existImage = await Image.query()
      .where('eventId', eventId)
      .where('takenAt', takenAt.toString())
      .where('code', code)
      .first()

    if (!existImage) {
      existImage = await Image.findBy('previewLink', formatFileName)
    }

    let image: Image

    if (existImage) {
      if (ownerId) {
        existImage.merge({ ownerId })
      }

      existImage.merge({
        eventId,
        code,
        takenAt,
        status,
      })
      await existImage.save()
      image = existImage
    } else {
      image = await Image.create({
        previewLink: formatFileName,
        ownerId: ownerId ?? user.id,
        eventId,
        code,
        takenAt,
        status,
      })
    }

    if (status === 'pending') {
      await Bull.add(new QueueImage().key, { imageId: image.id })
    }

    if (withTags) {
      const tagsToInclude = tags || []

      if (tagsToInclude.length) {
        const imageTags = await Tag.query()
          .whereRaw(
            `UPPER(title) IN (${tagsToInclude
              .map((tag) => {
                const bufferLatin1 = iconv.encode(tag, 'latin1')
                const correctTag = iconv.decode(bufferLatin1, 'utf8')

                return `'${correctTag.toUpperCase().replace("'", "\\'")}'`
              })
              .join(',')})`
          )
          .where('teamId', teamId)

        const tagsToSync = imageTags.filter((tag) => {
          if (tagsToUpdate.includes('all') || tagsToUpdate.length === 0) return true

          if (tagsToUpdate.includes('none')) return false

          if (tagsToUpdate.includes('maintype') && tag.type === 'mainType') return true

          if (tagsToUpdate.includes('subtype') && tag.type === 'subType') return true

          if (tagsToUpdate.includes('generic') && tag.type === 'generic') return true

          if (tagsToUpdate.includes('color') && tag.type === 'color') return true

          return false
        })

        const currentTags = await image.related('tags').query()
        const currentTagIds = currentTags.map((tag) => tag.id)
        const newTagIds = tagsToSync.map((tag) => tag.id)

        const tagsToAdd = newTagIds.filter((id) => !currentTagIds.includes(id))
        const tagsToRemove = currentTagIds.filter((id) => !newTagIds.includes(id))

        if (tagsToAdd.length > 0) {
          await image.related('tags').attach(tagsToAdd)
        }

        if (tagsToRemove.length > 0) {
          await image.related('tags').detach(tagsToRemove)
        }
      }
    }

    return response.created()
  }
}
