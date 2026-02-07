import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Admin from 'App/Models/Admin'
import { schema, rules } from '@ioc:Adonis/Core/Validator'
import { secretKey } from 'Config/app'
import jwt from 'jsonwebtoken'

export default class AuthController {
  public async auth({ request, response, auth }: HttpContextContract) {
    try {
      const { email, password } = await request.validate({
        schema: schema.create({
          email: schema.string({ trim: true }, [
            rules.exists({ table: 'admins', column: 'email' }),
          ]),
          password: schema.string({}),
        }),
        messages: {
          'email.required': 'Email não informado',
          'password.required': 'Senha não informada',
          'email.exists': 'Usuário não cadastrado',
        },
      })

      const token = (await auth.use('admin').attempt(email, password)).token

      return response.ok({ token: token })
    } catch (err) {
      response.badRequest({ message: 'Email ou senha inválido(s)!' })
    }
  }

  public async store({ request, response }: HttpContextContract) {
    let { name, email, password, roles } = await request.validate({
      schema: schema.create({
        name: schema.string(),
        email: schema.string({ trim: true }, [
          rules.email(),
          rules.unique({ table: 'admins', column: 'email' }),
        ]),
        password: schema.string({}),
        roles: schema.array().members(schema.number()),
      }),
      messages: {
        'email.email': 'Email Inválido',
        'email.unique': 'Email já cadastrado',
      },
    })

    const admin = await Admin.create({
      name: name,
      email: email,
      password: password,
    })

    admin.related('roles').sync(roles)

    const adminId = admin.id
    let expiresIn: number = 60 * 60 * 24 * 7 //sec * min * hour * day

    const token = jwt.sign({ id: adminId, role: 'admin' }, secretKey, { expiresIn })
    return response.created(Object.assign({ token: token }))
  }

  public async show({ response, auth }: HttpContextContract) {
    const user = auth.user as Admin
    return response.ok(await Admin.query().preload('roles').where('id', user.id).first())
  }
}
