/* eslint-disable camelcase */
import Env from '@ioc:Adonis/Core/Env'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { MercadoPagoConfig, OAuth } from 'mercadopago'

export default class Controller {
  private client = new MercadoPagoConfig({ accessToken: Env.get('MERCADO_PAGO_TOKEN') })

  public async store({ response }: HttpContextContract) {
    const oauth = new OAuth(this.client)

    const getAuthorizationURL = oauth.getAuthorizationURL({
      options: {
        client_id: Env.get('MERCADO_PAGO_CLIENT_ID'),
        redirect_uri: Env.get('MERCADO_PAGO_REDIRECT_URL'),
      },
    })

    return response.ok({ link: getAuthorizationURL })
  }
}
