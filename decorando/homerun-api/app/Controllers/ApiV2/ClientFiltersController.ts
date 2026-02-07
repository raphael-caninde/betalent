import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import ClientFilter from 'App/Models/ClientFilter'
import {
  ClientFilterUpdateValidator,
  ClientFilterValidator,
} from 'App/Validators/clientFilters/ClientFilterValidator'

export default class ClientFiltersController {
  public async index({ response, auth }: HttpContextContract) {
    const user = auth.user as Client

    const savedFilters = await ClientFilter.query()
      .select('id', 'name', 'created_at')
      .where('client_id', user.id)
      .orderBy('name')

    return response.ok({
      filters: savedFilters,
    })
  }

  public async store({ response, request, auth }) {
    const user = auth.user

    const { name, filters } = await request.validate(ClientFilterValidator)

    const clientFilter = await ClientFilter.create({
      name: name,
      clientId: user.id,
      filterIds: filters,
    })
    return response.ok({
      filter: clientFilter,
    })
  }

  public async show({ response, request }: HttpContextContract) {
    const savedFilterId = request.param('id')

    const savedFilters = await ClientFilter.query()
      .where('id', savedFilterId)
      .orderBy('name')
      .firstOrNotFound()

    return response.ok({ name: savedFilters.name, filters: JSON.parse(savedFilters.filterIds) })
  }

  public async update({ response, request, params }) {
    const { id } = params
    const { name } = await request.validate(ClientFilterUpdateValidator)

    const filter = await ClientFilter.query().where('id', id).firstOrNotFound()

    await filter.merge({ name }).save()

    return response.ok({
      filter: filter,
    })
  }

  public async destroy({ request, response }: HttpContextContract) {
    const filterId = request.param('id')

    const filter = await ClientFilter.query()
      .select('id', 'name')
      .where('id', filterId)
      .firstOrNotFound()

    filter.delete()

    return response.noContent()
  }
}
