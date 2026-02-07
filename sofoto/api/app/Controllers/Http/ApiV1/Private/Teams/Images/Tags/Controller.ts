import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Image from 'App/Models/Image'
import StoreValidator from 'App/Validators/ApiV1/Private/Team/Images/Tags/Validator'
import { TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async store({ request, response, bouncer }: HttpContextContract) {
    const { tags, images } = await request.validate(StoreValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))
    const dbImages = await Image.query().whereIn('id', images)

    dbImages.forEach((image) => {
      image.related('tags').sync(tags, false)
    })

    return response.created()
  }
}
