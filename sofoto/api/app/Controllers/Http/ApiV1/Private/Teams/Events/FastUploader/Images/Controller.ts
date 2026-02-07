import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import iconv from 'iconv-lite'

import BadRequestException from 'App/Exceptions/BadRequestException'
import Image from 'App/Models/Image'
import Tag from 'App/Models/Tag'
import { StoreValidator } from 'App/Validators/ApiV1/Private/Teams/FastUploader/Images/Validator'
import { EventIdParamsValidator, TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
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

    const imageTags = await Tag.query()
      .whereRaw(
        `UPPER(title) IN (${tags
          .map((tag) => {
            const bufferLatin1 = iconv.encode(tag, 'latin1')
            const correctTag = iconv.decode(bufferLatin1, 'utf8')

            return `'${correctTag.toUpperCase().replace("'", "\\'")}'`
          })
          .join(',')})`
      )
      .where('teamId', teamId)

    await image.related('tags').attach(imageTags.map((tag) => tag.id).filterFalsy())

    return response.created()
  }
}
