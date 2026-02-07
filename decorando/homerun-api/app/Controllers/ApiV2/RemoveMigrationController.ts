import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { schema, rules } from '@ioc:Adonis/Core/Validator'
import Client from 'App/Models/Client'
import StatusMigration from 'App/Models/StatusMigration'

export default class RemoveMigrationController {
  public async update({ request, response }: HttpContextContract) {
    try {
      const { email } = await request.validate({
        schema: schema.create({
          email: schema.string({ trim: true }, [
            rules.exists({ table: 'clients', column: 'email' }),
          ]),
        }),
        messages: {
          'email.required': 'Email não informado',
          'email.exists': 'Usuário não cadastrado',
        },
      })

      const client: Client | null = await Client.query()
        .select('id', 'migrated')
        .where('email', email)
        .firstOrFail()

      const log: StatusMigration | null = await StatusMigration.query()
        .where('client_id', client.id)
        .firstOrFail()

      log.delete()

      client.migrated = false

      client.save()
      return response.ok({ client })
    } catch (err) {
      response.badRequest({ message: err })
    }
  }
}
