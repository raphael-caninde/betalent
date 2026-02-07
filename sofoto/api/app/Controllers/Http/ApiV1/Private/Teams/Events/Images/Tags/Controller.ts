import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Image from 'App/Models/Image'
import { StoreValidator } from 'App/Validators/ApiV1/Private/Team/Event/Image/Tag/Validator'
import { ImageIdParamsValidator, TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async store({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { imageId },
    } = await request.validate(ImageIdParamsValidator)
    const { mainType, subType, generic } = await request.validate(StoreValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const image = await Image.query().where('id', imageId).firstOrNotFound()

    await image.related('tags').sync([mainType, subType, ...(generic || [])].filterFalsy())

    return response.created()
  }
}
