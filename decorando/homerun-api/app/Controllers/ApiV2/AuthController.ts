import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import Env from '@ioc:Adonis/Core/Env'
import ClientLogin from 'App/Models/ClientLogin'
import { DateTime } from 'luxon'
import { ClientStoreValidator } from 'App/Validators/clients/ClientValidator'
import Bull from '@ioc:Rocketseat/Bull'
import NewMember from 'App/Jobs/RDStation/NewMember'
import Class from 'App/Models/Class'
import {
  freeDaysLeft,
  hasClientPaidClasses,
  hasClientPaidClassesAuth,
} from 'App/Repositories/Client/ClientRepository'
import { IndexValidator } from 'App/Validators/AuthClient/Validator'
import { trace } from '@opentelemetry/api'

export default class AuthController {
  public async auth({ request, response, auth }: HttpContextContract) {
    const span = trace.getActiveSpan()
    try {
      const { email, password, platform, version } = await request.validate(IndexValidator)

      const client: Client | null = await Client.query()
        .preload('classes')
        .select('id', 'migrated', 'appFreeAccess')
        .where('email', email)
        .first()

      if (!client) {
        return response.badRequest({ message: 'Email não cadastrado!' })
      }

      if (!client.migrated) {
        await client.merge({ password: Env.get('MIGRATED_CLIENT_PASSWORD') }).save()
        throw new Error('Usuário não migrado!')
      }

      let expiresIn = '7 days'
      let firstAccess: string | null = null

      const hasPaidClasses = await hasClientPaidClassesAuth(client)
      const isApp = request.header('platform') === 'app'

      if (!hasPaidClasses) {
        if (client.appFreeAccess) {
          if (isApp) {
            const freeDays = freeDaysLeft(client.appFreeAccess)

            const hasExpiredFreeAccess = freeDays <= 0

            if (!hasExpiredFreeAccess) {
              expiresIn = freeDays + 'days'
            } else {
              return response.badRequest({ message: 'Periodo de acesso expirado!' })
              // throw new Error('Periodo gratuíto expirado')
            }
          }
        } else {
          firstAccess =
            platform !== 'android'
              ? 'Seja bem-vindo! Você acaba de realizar um cadastro gratuito em nosso aplicativo.'
              : 'Seja bem-vindo! Você acaba de realizar um cadastro gratuito em nosso aplicativo. Durante os próximos 7 dias, você terá acesso ilimitado ao Vade Mecum de Questões. Após tal prazo, os cadastros gratuitos serão desativados por inatividade no app, mas ainda conseguirão acessar a versão gratuita através do nosso site. \nCaso você queira reativar seu acesso via app, será necessário adquirir um plano em nosso site.'

          await Client.query().where('email', email).update({ appFreeAccess: new Date() })
        }
      }

      const payload = await auth.use('api').attempt(email, password, {
        expiresIn,
      })

      await ClientLogin.updateOrCreate(
        { clientId: payload.user.id, platform: platform || 'chrome' },
        {
          clientId: payload.user.id,
          platform: platform || 'chrome',
          osVersion: version || 'last',
          createdAt: DateTime.now(),
        }
      )

      if (span) {
        span.addEvent('client_login', {
          'clientId': payload.user.id,
          'platform': platform || 'unknown',
          'osVersion': version || 'unknown',
          'firstAccess': firstAccess || 'false',
          'expiresIn': expiresIn,
          'user.email': payload.user.email || 'unknown',
          'user.appFreeAccess': client.appFreeAccess?.toISODate() || 'unknown',
          'user.migrated': !!client.migrated,
          'user.hasPaidClasses': hasPaidClasses,
        })
      }

      return response.ok(
        Object.assign({ token: payload.token }, firstAccess ? { firstAccess: firstAccess } : {})
      )
    } catch (err: any) {
      if (span) {
        span.recordException(err)
        span.setAttribute('error', true)
      }
      const error = JSON.stringify(err)
      switch (true) {
        case error.includes('Periodo gratuíto expirado'):
          return response.badRequest({ message: 'Periodo de acesso expirado!' })
        case error.includes('Email Inválido'):
          return response.badRequest({ message: 'Email Inválido!' })
        case error.includes('Usuário não cadastrado'):
          return response.badRequest({ message: 'Email não cadastrado!' })
        case error.includes('Usuário não migrado!'):
          return response.badRequest({
            message: 'Este usuário não foi migrado ainda.',
            canMigrate: true,
          })
        case error.includes('E_INVALID_AUTH_PASSWORD: Password mis-match'):
          return response.badRequest({ message: 'Senha Incorreta!' })
        default:
          return response.badRequest({ message: error })
      }
    }
  }

  public async refresh({ request, response, auth }: HttpContextContract) {
    try {
      const user = auth.user as Client

      const client: Client | null = await Client.query()
        .preload('classes')
        .where('email', user.email)
        .firstOrFail()

      const hasPaidClasses = await hasClientPaidClasses(client)
      const isApp = request.header('platform') === 'app'

      let expiresIn = '7 days'

      if (isApp && !hasPaidClasses) {
        if (client.appFreeAccess) {
          const freeDays = freeDaysLeft(client.appFreeAccess)

          const hasExpiredFreeAccess = freeDays <= 0

          if (!hasExpiredFreeAccess) {
            expiresIn = freeDays + 'days'
          } else {
            throw new Error('Periodo gratuíto expirado')
          }
        } else {
          throw new Error('Periodo gratuíto expirado')
        }
      }

      const payload = await auth.use('api').generate(client, {
        expiresIn,
      })

      if (!payload.user.migrated) {
        throw new Error('Usuário não migrado!')
      }

      return response.ok({ token: payload.token })
    } catch (err: any) {
      return response.badRequest({ message: 'Login expirado.' })
    }
  }

  public async store({ request, response, auth }: HttpContextContract) {
    try {
      let { name, email, password, cpfCnpj, phone, interest } = await request.validate(
        ClientStoreValidator
      )

      const cpfCnpjFormatted: string | null = cpfCnpj ? cpfCnpj?.replace(/\D/g, '') : null

      const newClient = await Client.create({
        name: name,
        email: email,
        password: password,
        appFreeAccess: DateTime.now().plus({ days: 7 }),
        phone,
        interest,
        migrated: true,
        cpfCnpj: cpfCnpjFormatted,
      })
      Bull.add(new NewMember().key, {
        name,
        email,
        phone,
        interest: interest?.toLowerCase() || '',
      })
      const freeClass = await Class.findBy('id', 43)

      if (freeClass) {
        await newClient.related('classes').attach([freeClass.id])
      }

      const payload = await auth.use('api').attempt(email, password)
      return response.created(Object.assign({ token: payload.token }))
    } catch (err: any) {
      const error = JSON.stringify(err)
      switch (true) {
        case error.includes('Email Inválido'):
          return response.badRequest({ errorMessage: 'Email Inválido' })
        case error.includes('Email já cadastrado'):
          return response.badRequest({ errorMessage: 'Email já cadastrado' })
        default:
          return response.badRequest(error)
      }
    }
  }
}
