/* eslint-disable camelcase */
import Env from '@ioc:Adonis/Core/Env'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { DateTime } from 'luxon'
import { MercadoPagoConfig, OAuth } from 'mercadopago'

import TeamMercadopagoToken from 'App/Models/TeamMercadopagoToken'
import { StoreValidator } from 'App/Validators/ApiV1/Private/MercadoPagoConfigure/AccessToken/Validator'
import { TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  private client = new MercadoPagoConfig({ accessToken: Env.get('MERCADO_PAGO_TOKEN') })

  public async store({ response, request }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)
    const { code, state } = await request.validate(StoreValidator)

    if (code) {
      const oauth = new OAuth(this.client)

      try {
        const response = await oauth.create({
          body: {
            client_id: Env.get('MERCADO_PAGO_CLIENT_ID'),
            client_secret: Env.get('MERCADO_PAGO_SECRET'),
            code,
            redirect_uri: Env.get('MERCADO_PAGO_REDIRECT_URL'),
          },
        })

        await TeamMercadopagoToken.updateOrCreate(
          { teamId: Number(teamId) },
          {
            accessToken: response.access_token,
            refreshToken: response.refresh_token,
            expiresIn: DateTime.now().plus({ seconds: response.expires_in }),
            teamId: Number(teamId),
            state,
          }
        )
      } catch (error) {
        throw new Error(error)
      }
    }

    response.created()
  }
}
