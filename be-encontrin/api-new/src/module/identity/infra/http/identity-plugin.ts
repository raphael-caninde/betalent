import { FZKitPlugin } from '@fzkit/base'
import { AppleOAuth2Plugin } from '@fzkit/oauth2-apple'
import { OAuth2BaseConfigPlugin } from '@fzkit/oauth2-base'
import { GoogleOAuth2Plugin } from '@fzkit/oauth2-google'
import { Env } from '@shared/infra/environment.js'
import type { FastifyInstance } from 'fastify'
import { SessionService } from '../../core/service/session-service.js'
import { UserService } from '../../core/service/user-service.js'
import { ExternalAuthDao } from '../dao/external-auth-dao.js'
import { UserDao } from '../dao/user-dao.js'
import { GeolocationController } from './controller/geolocation-controller.js'
import { SessionController } from './controller/session-controller.js'
import { UserController } from './controller/user-controller.js'

export interface IdentityPluginInstance extends FastifyInstance {}

export class IdentityPlugin extends FZKitPlugin<IdentityPluginInstance> {
  protected override plugin(scope: IdentityPluginInstance): Promise<void> {
    const userDao = new UserDao(scope.db)
    const externalAuthDao = new ExternalAuthDao(scope.db)
    const sessionService = new SessionService(userDao, externalAuthDao)
    const userService = new UserService(userDao, externalAuthDao)
    new SessionController(scope, sessionService)
    new UserController(scope, userService)
    new GeolocationController(scope, userDao)
    scope.register(OAuth2BaseConfigPlugin, {
      applicationUrl: Env.APPLICATION_URL,
      async dataProcessor({ data: originalData, reply, request, sseDispatcher }) {
        const data = { ...originalData }
        try {
          switch (data.provider) {
            case 'google': {
              const user = await sessionService.loginWithGoogle({
                email: data.data.email,
                raw: data.data,
              })
              if (user) {
                request.session.setUser(user)
              }
              break
            }
            case 'apple': {
              const user = await sessionService.loginWithApple({
                email: data.data.email,
                raw: data.data,
              })
              if (user?.rawData?.firstName && user?.rawData?.lastName) {
                data.data.name = `${user.rawData.firstName} ${user.rawData.lastName}`
              }
              if (user?.id) {
                request.session.setUser(user)
              }
              break
            }
            default:
              throw new Error('Unsupported provider')
          }
          sseDispatcher(
            {
              type: 'success',
              data: {
                session: request.session.user
                  ? {
                      token: request.session.token,
                    }
                  : null,
                raw: data,
              },
            },
            true,
          )
          reply.redirect('/oauth2/success')
        } catch (error) {
          sseDispatcher(
            {
              type: 'error',
              data: {
                // biome-ignore lint/suspicious/noExplicitAny: <explanation>
                error: (error as any)?.message ?? 'Unknown error',
              },
            },
            true,
          )
          reply.redirect('/oauth2/failure')
        }
      },
      async errorProcessor({ error, reply, sseDispatcher }) {
        scope.log.error('OAuth2 error', error)
        sseDispatcher({
          type: 'error',
          data: {
            data: {
              message: error?.message ?? 'Unknown error',
              stack: error?.stack,
            },
          },
        })
        reply.redirect('/oauth2/failure')
      },
    })
    scope.register(GoogleOAuth2Plugin, {
      client: {
        id: Env.GOOGLE_CLIENT_ID,
        secret: Env.GOOGLE_CLIENT_SECRET,
      },
      scope: ['profile', 'email'],
    })
    scope.register(AppleOAuth2Plugin, {
      scope: ['name', 'email'],
      credentials: {
        clientId: Env.APPLE_CLIENT_ID,
        keyId: Env.APPLE_KEY_ID,
        teamId: Env.APPLE_TEAM_ID,
        privateKey: Env.APPLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        expiresIn: 180 * 24 * 60 * 60, // 180 days
      },
      async onFirstAccess(data) {
        await sessionService.saveFirstAppleAccess(data)
      },
    })
    return Promise.resolve()
  }
}
