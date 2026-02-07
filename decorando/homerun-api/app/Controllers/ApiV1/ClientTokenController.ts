import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import { UserTokenValidator } from 'App/Validators/userToken/UserTokenValidator'
export default class AdminController {
  public async store({ request, response, auth }: HttpContextContract) {
    const { email } = await request.validate(UserTokenValidator)

    const client = await Client.query()
      .preload('classes')
      .where('email', email.toLowerCase())
      .first()

    if (!client) {
      return response.notFound(`Cliente não encontrado com o email: ${email}`)
    }

    const payload = await auth.use('api').generate(client, {
      expiresIn: '24 hours',
    })

    return response.ok({
      email: client.email,
      id: client.id,
      token: payload.token,
    })
  }
}
