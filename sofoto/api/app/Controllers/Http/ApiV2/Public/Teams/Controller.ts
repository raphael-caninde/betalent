// import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Drive from '@ioc:Adonis/Core/Drive'

import Team from 'App/Models/Team'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'

export default class Controller {
  public async index({ response, request }) {
    const { page = 1, perPage = 10 } = await request.validate(PaginatorValidator)

    const teams = await Team.query()
      .preload('events')
      .whereHas('events', (builder) => builder)
      .paginate(page, Number(perPage))

    let formattedTeams: Array<{}> = []

    for await (const {
      instagram,
      name,
      slug,
      logo,
      teamAddress,
      physicalProduct,
      bannerImage,
      mainPhotographer,
    } of teams) {
      try {
        const bannerUrl = await Drive.use('profile').getSignedUrl(bannerImage)
        const logoUrl = await Drive.use('profile').getSignedUrl(logo as string)

        formattedTeams.push({
          instagram,
          name,
          slug,
          logoUrl,
          teamAddress,
          physicalProduct,
          bannerUrl,
          mainPhotographer,
        })
      } catch (error) {
        formattedTeams.push({
          instagram,
          name,
          slug,
          logoUrl: '',
          teamAddress,
          physicalProduct,
          bannerUrl: '',
          mainPhotographer,
        })
      }
    }

    return response.ok({ formattedTeams, meta: teams.getMeta() })
  }
}
