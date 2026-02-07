import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import User from 'App/Models/User'
import { IdUserUpdateParamsValidator, TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async update({ response, auth, request, bouncer }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)
    const {
      params: { id },
    } = await request.validate(IdUserUpdateParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    await User.query()
      .if(auth.use('admin').user!.role !== 'master', (builder) => builder.where('teamId', teamId))
      .where('id', id)
      .activate()

    return response.noContent()
  }
}
