import Drive from '@ioc:Adonis/Core/Drive'
import Encryption from '@ioc:Adonis/Core/Encryption'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import randomstring from 'randomstring'

import Team from 'App/Models/Team'
import { StoreValidator, UpdateValidator } from 'App/Validators/ApiV1/Private/Team/Validator'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'
import { IdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, bouncer }: HttpContextContract) {
    await bouncer.with('AdminPolicy').authorize('onlyMaster')

    const { page = 1, perPage = 10, search } = await request.validate(PaginatorValidator)

    const teams = await Team.query()
      .withCount('users', (builder) => builder.as('totalUsers'))
      .if(search, (builder) => builder.whereLike('name', search!))
      .paginate(page, Number(perPage))

    let formattedResponse: Array<{
      id: number
      name: string
      slug: string
      logo: string
      physicalProduct: boolean
      totalUsers: number
      bannerUrl: string
      teamAddress: string
      mainPhotographer: string
      instagram: string
    }> = []

    for await (const {
      id,
      name,
      logo,
      slug,
      physicalProduct,
      teamAddress,
      mainPhotographer,
      instagram,
      bannerImage,
      $extras: { totalUsers },
    } of teams.all()) {
      let logoUrl = ''
      let bannerUrl = ''

      try {
        logoUrl = await Drive.use('profile').getSignedUrl(logo as string)

        bannerUrl = await Drive.use('profile').getSignedUrl(bannerImage)
      } catch (error) {
        logoUrl = logoUrl ? logoUrl : ''
        bannerUrl = bannerUrl ? bannerUrl : ''
      }

      formattedResponse.push({
        id,
        name,
        slug,
        physicalProduct,
        logo: logoUrl,
        totalUsers,
        bannerUrl,
        instagram,
        mainPhotographer,
        teamAddress,
      })
    }

    return response.ok({
      data: formattedResponse,
      meta: teams.getMeta(),
    })
  }

  public async store({ request, response, bouncer }: HttpContextContract) {
    await bouncer.with('AdminPolicy').authorize('onlyMaster')

    const { name, teamAddress, physicalProduct, instagram, mainPhotographer, bannerImage } =
      await request.validate(StoreValidator)

    if (bannerImage) {
      const bannerName = `${randomstring.generate(40)}.jpeg`

      await bannerImage?.moveToDisk('', { name: bannerName }, 'profile')

      await Team.create({
        name,
        teamAddress,
        physicalProduct,
        bannerImage: bannerName,
        mainPhotographer,
        instagram,
      })

      return response.created()
    }

    await Team.create({
      name,
      teamAddress,
      physicalProduct,
      mainPhotographer,
      instagram,
    })

    return response.created()
  }

  public async show({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(id))

    const {
      name,
      logo,
      slug,
      teamAddress,
      mainPhotographer,
      physicalProduct,
      instagram,
      teamGateway,
      googleAuth,
      bannerImage,
      $extras: { totalUsers },
    } = await Team.query()
      .where('id', id)
      .preload('teamGateway', (query) => query.preload('gateway'))
      .preload('googleAuth')
      .withCount('users', (builder) => builder.as('totalUsers'))
      .firstOrNotFound()

    let logoUrl = ''
    let bannerUrl = ''

    try {
      logoUrl = await Drive.use('profile').getSignedUrl(logo as string)
    } catch (error) {
      //
    }

    try {
      bannerUrl = await Drive.use('profile').getSignedUrl(bannerImage)
    } catch (error) {
      //
    }
    const gatewayData = Encryption.decrypt(teamGateway?.gatewayData)

    return response.ok({
      name,
      id,
      logoUrl,
      bannerUrl,
      slug,
      gatewayData,
      gateway: teamGateway?.gateway,
      teamGateway,
      googleDrive: {
        isConnected: !!googleAuth,
        rootFolderId: googleAuth?.rootFolderId || null,
      },
      physicalProduct,
      teamAddress,
      instagram,
      mainPhotographer,
      totalUsers,
    })
  }

  public async update({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)
    const { name, teamAddress, physicalProduct, bannerImage, instagram, mainPhotographer } =
      await request.validate(UpdateValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(id))

    const team = await Team.query().where('id', id).firstOrNotFound()

    if (bannerImage) {
      const bannerName = `${randomstring.generate(40)}.jpeg`

      bannerImage?.moveToDisk('', { name: bannerName }, 'profile')

      await team
        .merge({
          name,
          teamAddress,
          physicalProduct,
          bannerImage: bannerName,
          instagram,
          mainPhotographer,
        })
        .save()

      return response.noContent()
    }

    await team
      .merge({
        name,
        teamAddress,
        physicalProduct,
        instagram,
        mainPhotographer,
      })
      .save()

    return response.noContent()
  }

  public async destroy({ request, response, bouncer }: HttpContextContract) {
    await bouncer.with('AdminPolicy').authorize('onlyMaster')

    const {
      params: { id },
    } = await request.validate(IdParamsValidator)

    await Team.query().where('id', id).delete()

    return response.noContent()
  }
}
