import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Image from 'App/Models/Image'
import { ImageGroupParamsValidator, TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { group },
    } = await request.validate(ImageGroupParamsValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const image = await Image.query().preload('tags').where('group', group).firstOrNotFound()

    return response.ok({
      mainTags: image.tags.filter((tag) => tag.type === 'mainType')[0],
      subTags: image.tags.filter((tag) => tag.type === 'subType')[0],
      generics: image.tags.filter((tag) => tag.type === 'generic'),
    })
  }
}
