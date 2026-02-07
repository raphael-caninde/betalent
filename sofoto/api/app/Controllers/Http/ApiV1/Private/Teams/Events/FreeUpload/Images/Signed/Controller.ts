import { S3Driver } from '@bemobile-tech/drive-s3/build/src/Drivers/S3'
import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Image from 'App/Models/Image'
import { IndexValidator } from 'App/Validators/ApiV1/Private/Teams/FreeUpload/Images/Signed/Validator'
import { TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, bouncer }: HttpContextContract) {
    const {
      fileName,
      code,
      takenAt,
      params: { eventId },
    } = await request.validate(IndexValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    const formatFileName = `event_${eventId}/${fileName}`

    const image = await Image.query()
      .where('preview_link', formatFileName)
      .where('code', code)
      .where('takenAt', takenAt.toString())
      .first()

    if (image) {
      return response.noContent()
    }

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const url = await (Drive.use('preview') as S3Driver).putSignedUrl(formatFileName)

    return response.ok({ url })
  }
}
