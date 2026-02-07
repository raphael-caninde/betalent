import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Watermark from 'App/Models/Watermark'
import { StoreValidator } from 'App/Validators/ApiV1/Private/Team/Watermark/Validator'
import { TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const watermarks = await Watermark.query().where('teamId', teamId).orderBy('id', 'desc')

    const vertical = watermarks.find(({ orientation }) => orientation === 'vertical')
    const horizontal = watermarks.find(({ orientation }) => orientation === 'horizontal')

    if (!horizontal && vertical) {
      return response.ok({
        vertical: {
          link: vertical.link,
          codeX: vertical.codeX,
          codeY: vertical.codeY,
          dateX: vertical.dateX,
          dateY: vertical.dateY,
        },
        horizontal: {
          link: '',
          codeX: '',
          codeY: '',
          dateX: '',
          dateY: '',
        },
      })
    }

    if (!vertical && horizontal) {
      return response.ok({
        horizontal: {
          link: horizontal.link,
          codeX: horizontal.codeX,
          codeY: horizontal.codeY,
          dateX: horizontal.dateX,
          dateY: horizontal.dateY,
        },
        vertical: {
          link: '',
          codeX: '',
          codeY: '',
          dateX: '',
          dateY: '',
        },
      })
    }

    if (vertical && horizontal) {
      return response.ok({
        vertical: {
          link: vertical.link,
          codeX: vertical.codeX,
          codeY: vertical.codeY,
          dateX: vertical.dateX,
          dateY: vertical.dateY,
        },
        horizontal: {
          link: horizontal.link,
          codeX: horizontal.codeX,
          codeY: horizontal.codeY,
          dateX: horizontal.dateX,
          dateY: horizontal.dateY,
        },
      })
    }
  }

  public async store({ request, response, bouncer }: HttpContextContract) {
    const { image, orientation, codeX, codeY, dateX, dateY } = await request.validate(
      StoreValidator
    )

    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const fileName = `team_${teamId}/${orientation}`

    await image?.moveToDisk('', { name: fileName }, 'watermark')

    await Watermark.updateOrCreate(
      { orientation, teamId: Number(teamId) },
      {
        link: fileName,
        orientation,
        teamId: Number(teamId),
        codeX,
        codeY,
        dateX,
        dateY,
      }
    )

    return response.created()
  }
}
