import { string } from '@ioc:Adonis/Core/Helpers'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import PhoneFormatter from 'phone-formatter'

import Client from 'App/Models/Client'
import { StoreValidator, UpdateValidator } from 'App/Validators/ApiV1/Private/Client/Validator'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'
import { IdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { page = 1, perPage = 10, search } = await request.validate(PaginatorValidator)

    const clients = await Client.query()
      .if(search, (builder) => builder.whereILike('name', search!).orWhereILike('email', search!))
      .paginate(page, Number(perPage))

    return response.ok({
      data: clients.all().map(({ id, name, email, telephone, profilePicture }) => ({
        id,
        name,
        email,
        telephone,
        profilePicture,
      })),
      meta: clients.getMeta(),
    })
  }

  public async store({ request, response }: HttpContextContract) {
    const { email, name } = await request.validate(StoreValidator)

    await Client.create({
      email,
      name,
      password: string.generateRandom(32),
    })

    response.created()
  }

  public async show({ request, response }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)

    const { name, email, profilePicture, telephone, instagram } = await Client.query()
      .where('id', id)
      .firstOrNotFound()

    return response.ok({
      id,
      name,
      email,
      instagram,
      telephone: PhoneFormatter.format(telephone?.replace(/\D+/g, ''), '(NN) NNNNN-NNNN', {
        normalize: true,
      }),
      profilePicture,
    })
  }

  public async update({ request, response }: HttpContextContract) {
    const { email, name, telephone } = await request.validate(UpdateValidator)
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)

    const client = await Client.query().where('id', id).firstOrNotFound()

    await client.merge({ name, email, telephone }).save()

    return response.noContent()
  }

  public async destroy({ request, response }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)

    await Client.query().where('id', id).delete()

    return response.noContent()
  }
}
