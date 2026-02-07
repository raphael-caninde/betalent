import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import BadRequestException from 'App/Exceptions/BadRequestException'
import Image from 'App/Models/Image'
import { StoreValidator } from 'App/Validators/ApiV1/Private/Team/Event/Image/Group/Unmount/Validator'
import { ImageIdParamsValidator, TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async store({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { imageId },
    } = await request.validate(ImageIdParamsValidator)
    const { all = false } = await request.validate(StoreValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const { group } = await Image.query().where('id', imageId).firstOrNotFound()

    if (!group) {
      throw new BadRequestException('Image do not have a group')
    }

    await Image.query()
      .if(!all, (builder) => builder.where('id', imageId))
      .where('group', group)
      .update({
        group: null,
      })

    return response.created()
  }
}
