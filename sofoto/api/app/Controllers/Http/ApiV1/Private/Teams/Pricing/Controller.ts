import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Pricing from 'App/Models/Pricing'
import Team from 'App/Models/Team'
import { StorePrice, UpdatePrice } from 'App/Validators/ApiV1/Private/Team/Validator'
import { IdTeamParamsValidator, TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const prices = await Pricing.query().where('teamId', teamId)

    return response.ok(prices)
  }

  public async store({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const {
      normalPrice,
      thirtyDaysPrice,
      sixtyDaysPrice,
      twoImagesPercentage,
      threeImagesPercentage,
      fourImagesPercentage,
      fiveImagesPercentage,
      sixImagesPercentage,
    } = await request.validate(StorePrice)

    const team = await Team.query().where('id', teamId).firstOrNotFound()

    await team.related('prices').updateOrCreate(
      { teamId: Number(teamId) },
      {
        normalPrice,
        thirtyDaysPrice,
        sixtyDaysPrice,
        twoImagesPercentage,
        threeImagesPercentage,
        fourImagesPercentage,
        fiveImagesPercentage,
        sixImagesPercentage,
      }
    )

    return response.created()
  }

  public async show({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdTeamParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(id))

    const price = await Pricing.query().where('team_id', id).firstOrNotFound()

    return response.ok(price)
  }

  public async update({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdTeamParamsValidator)
    const {
      normalPrice,
      thirtyDaysPrice,
      sixtyDaysPrice,
      twoImagesPercentage,
      threeImagesPercentage,
      fourImagesPercentage,
      fiveImagesPercentage,
      sixImagesPercentage,
    } = await request.validate(UpdatePrice)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(id))

    const price = await Pricing.query().where('team_id', id).firstOrNotFound()

    await price
      .merge({
        normalPrice,
        thirtyDaysPrice,
        sixtyDaysPrice,
        twoImagesPercentage,
        threeImagesPercentage,
        fourImagesPercentage,
        fiveImagesPercentage,
        sixImagesPercentage,
      })
      .save()

    return response.noContent()
  }

  public async destroy({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdTeamParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(id))

    await Pricing.query().where('team_id', id).delete()

    return response.noContent()
  }
}
