import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import { schema, rules } from '@ioc:Adonis/Core/Validator'
import Bull from '@ioc:Rocketseat/Bull'
import SendRedefinition from 'App/Jobs/SendRedefinition/SendRedefinition'
import ImportClientDatum from 'App/Jobs/ImportClientDatum/ImportClientDatum'

export default class RedefinitionsController {
  public async sendCode({ request, response }: HttpContextContract) {
    try {
      const payload = await request.validate({
        schema: schema.create({
          email: schema.string({ trim: true }, [
            rules.exists({ table: 'clients', column: 'email' }),
          ]),
          sendLink: schema.number.optional(),
        }),
        messages: {},
      })
      const email = payload.email

      const code = String(Math.floor(100000 + Math.random() * 899999))
      const now = Date.now()

      const encryptCode = Buffer.from(
        JSON.stringify({
          date: now,
          tries: 0,
          code: code,
          email: email,
        })
      ).toString('base64')

      const client = await Client.query().where('email', email).firstOrFail()

      if (!client.migrated && payload.sendLink === 1) {
        throw new Error('Usuário não migrado!')
      }

      client.code = encryptCode

      await client.save()

      Bull.add(new SendRedefinition().key, {
        email: email,
        code: code,
        name: client.name,
        sendLink: payload.sendLink,
      })

      return response.ok({})
    } catch (err: any) {
      const error = JSON.stringify(err)
      switch (true) {
        case error.includes('exists validation failure'):
          return response.badRequest({ errorMessage: 'Email não cadastrado' })
        case error.includes('Usuário não migrado!'):
          return response.badRequest({ errorMessage: 'Este usuário não foi migrado ainda.' })
        default:
          return response.badRequest(error)
      }
    }
  }

  public async updatePassword({ request, response }: HttpContextContract) {
    try {
      const { code, email, password } = await request.validate({
        schema: schema.create({
          email: schema.string({ trim: true }, [
            rules.exists({ table: 'clients', column: 'email' }),
          ]),
          password: schema.string({ trim: true }),
          code: schema.string({ trim: true }),
        }),
        messages: {},
      })

      const client: Client | null = await Client.query()
        .select('id', 'code', 'migrated')
        .where('email', email)
        .first()

      if (!client || client.code === null) {
        return response.abort({ errorMessage: 'Código não encontrado' }, 401)
      }

      const encryptedCode: string = client.code

      const decriptedData = JSON.parse(Buffer.from(encryptedCode, 'base64').toString('ascii'))

      const clientToUpdate: Client = await Client.findByOrFail('id', client?.id)
      // const now = Date.now()
      // const valid = (now - decriptedData.date) / 1000

      // if (code === decriptedData.code && valid < 900 && decriptedData.tries < 3) {
      if (code === decriptedData.code) {
        await clientToUpdate.merge({ password: password, code: null }).save()

        if (!client.migrated) {
          Bull.add(new ImportClientDatum().key, {
            oldClientId: null,
            clientEmail: email,
          })
        }

        return response.ok({ message: 'Senha redefinida' })
      } else {
        const encryptCode: string = Buffer.from(
          JSON.stringify({
            date: decriptedData.date,
            tries: decriptedData.tries + 1,
            code: decriptedData.code,
          })
        ).toString('base64')

        await clientToUpdate.merge({ code: encryptCode }).save()

        return response.badRequest({ message: 'Código inválido' })
      }
    } catch (err: any) {
      const error = JSON.stringify(err)
      return response.badRequest(error)
    }
  }

  public async checkCode({ request, response }: HttpContextContract) {
    try {
      const { code, email } = await request.validate({
        schema: schema.create({
          email: schema.string({ trim: true }, [
            rules.exists({ table: 'clients', column: 'email' }),
          ]),
          code: schema.string({ trim: true }),
        }),
        messages: {},
      })

      const client: Client | null = await Client.query()
        .select('id', 'code', 'migrated')
        .where('email', email)
        .first()

      if (!client) {
        return response.badRequest({ message: 'Cliente não encontrado' })
      }

      if (client.code === null) {
        return response.badRequest({ message: 'Código não encontrado' })
      }

      const encryptedCode: string = client.code

      const decriptedData = JSON.parse(Buffer.from(encryptedCode, 'base64').toString('ascii'))

      // const now = Date.now()
      // const valid = (now - decriptedData.date) / 1000

      // if (code === decriptedData.code && valid < 900 && decriptedData.tries < 3) {
      if (code === decriptedData.code) {
        return response.ok({ message: 'Código válido' })
      } else {
        const encryptCode: string = Buffer.from(
          JSON.stringify({
            date: decriptedData.date,
            tries: decriptedData.tries + 1,
            code: decriptedData.code,
          })
        ).toString('base64')

        await client.merge({ code: encryptCode }).save()

        return response.badRequest({ message: 'Código inválido' })
      }
    } catch (err: any) {
      const error = JSON.stringify(err)
      return response.badRequest(error)
    }
  }
}
