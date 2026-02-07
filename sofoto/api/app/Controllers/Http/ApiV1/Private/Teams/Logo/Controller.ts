import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import randomstring from 'randomstring'

import Team from 'App/Models/Team'
import { StoreLogo } from 'App/Validators/ApiV1/Private/Team/Validator'
import { TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const team = await Team.query().where('id', Number(teamId)).firstOrNotFound()

    let logo = ''

    try {
      logo = await Drive.use('profile').getSignedUrl(team.logo as string)
    } catch (error) {
      logo = logo ? logo : ''
    }

    return response.ok({ logo })
  }

  public async store({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const { logo } = await request.validate(StoreLogo)

    if (logo) {
      const logoName = `${randomstring.generate(40)}.jpeg`

      logo?.moveToDisk('', { name: logoName }, 'profile')

      await Team.updateOrCreate(
        { id: Number(teamId) },
        {
          logo: logoName,
        }
      )

      response.created()
    }

    return
  }
}
