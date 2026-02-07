import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { v4 as uuid } from 'uuid'

import Image from 'App/Models/Image'
import { StoreValidator } from 'App/Validators/ApiV1/Private/Team/Event/Image/Group/Validator'
import { TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async store({ request, response, bouncer }: HttpContextContract) {
    const { images } = await request.validate(StoreValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    await Image.query().whereIn('id', images).update({
      group: uuid(),
    })

    return response.created()
  }
}
