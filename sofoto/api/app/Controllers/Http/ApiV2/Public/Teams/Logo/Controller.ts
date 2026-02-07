import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Team from 'App/Models/Team'
import { TeamSlugParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ response, request }: HttpContextContract) {
    const {
      params: { teamSlug },
    } = await request.validate(TeamSlugParamsValidator)

    const team = await Team.query().where('slug', teamSlug).firstOrNotFound()

    let banner = ''
    let logo = ''

    try {
      banner = await Drive.use('profile').getSignedUrl(team.bannerImage as string)
    } catch (error) {
      banner = banner ? banner : ''
    }

    try {
      logo = await Drive.use('profile').getSignedUrl(team.logo as string)
    } catch (error) {
      logo = logo ? logo : ''
    }

    return response.ok({ logo, banner, name: team.name, instagram: team.instagram })
  }
}
