import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Client from 'App/Models/Client'
import ClientAddress from 'App/Models/ClientAddress'
import { StoreValidator } from 'App/Validators/ApiV2/Private/Profile/Address/Validator'

export default class Controller {
  public async index({ auth, response }: HttpContextContract) {
    const user = auth.user! as Client
    const address = await ClientAddress.query().where('clientId', user.id).first()

    return response.ok(address)
  }

  public async store({ auth, response, request }: HttpContextContract) {
    const user = auth.user! as Client
    const { cep, address, neighborhood, number, complement, city, state, isChargeAddress } =
      await request.validate(StoreValidator)

    await ClientAddress.updateOrCreate(
      { clientId: user.id },
      {
        cep,
        address,
        neighborhood,
        number,
        complement,
        city,
        state,
        isChargeAddress,
        clientId: user.id,
      }
    )

    return response.noContent()
  }
}
