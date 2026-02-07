import { S3Driver } from '@bemobile-tech/drive-s3/build/src/Drivers/S3'
import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import { IndexValidator } from 'App/Validators/ApiV1/Private/Team/Watermark/Signed/Validator'
import { TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)
    const { orientation } = await request.validate(IndexValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const url = await (Drive.use('watermark') as S3Driver).putSignedUrl(
      `team_${teamId}/${orientation}`
    )

    return response.ok({ url })
  }
}
