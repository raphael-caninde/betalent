import { createHash, randomBytes } from 'node:crypto'
import { tp } from '@clickmax/api-utils'
import type { FastifyReply } from 'fastify'
import { Env } from './environment.js'

declare module 'fastify' {
  interface FastifyReply {
    setCmCookie: (this: FastifyReply, force?: boolean) => string
  }
}

export const cmCookiePlugin = tp(async (app) => {
  app.decorateReply('setCmCookie', setCmCookie)
})

function setCmCookie(this: FastifyReply, force = false) {
  let hash = this.request.cookies[Env.CLICKMAX_PAYMENTS_COOKIE_NAME]

  this.log.debug({ hash, force }, 'setCmCookie')

  if (!hash || force) {
    hash = createHash('sha256').update(randomBytes(128)).digest('hex')

    this.log.debug({ newHash: hash }, 'setCmCookie')

    this.setCookie(Env.CLICKMAX_PAYMENTS_COOKIE_NAME, hash, {
      domain: Env.CLICKMAX_APP_COOKIE_DOMAIN,
      path: '/',
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      expires: new Date(Date.now() + Env.CLICKMAX_PAYMENTS_COOKIE_EXPIRES_IN_MS),
    })

    this.log.debug(
      {
        domain: Env.CLICKMAX_APP_COOKIE_DOMAIN,
        path: '/',
        httpOnly: true,
        secure: true,
        expires: new Date(Date.now() + Env.CLICKMAX_PAYMENTS_COOKIE_EXPIRES_IN_MS),
      },
      'setCmCookie',
    )
  }

  return hash
}
