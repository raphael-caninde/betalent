import type { ClickmaxEnvSchema } from '@clickmax/envs'
import fastifyCors from '@fastify/cors'
import escapeStringRegexp from 'escape-string-regexp'
import { tp } from './tp.js'

export interface CorsPluginOptions {
  CLICKMAX_ENV: ClickmaxEnvSchema
  CLICKMAX_APP_COOKIE_DOMAIN: string
}

export const corsPlugin = tp<CorsPluginOptions>(async (scope, options) => {
  const domains = new Set(`.${options.CLICKMAX_APP_COOKIE_DOMAIN}`)

  // Allows for localhost requests to ping our staging server
  if (options.CLICKMAX_ENV === 'staging') {
    domains.add('.clickmax.localhost')
  }

  await scope.register(fastifyCors, {
    origin: Array.from(domains, escapeStringRegexp).map((domain) => new RegExp(`${domain}$`)),
    hook: 'onRequest',
    credentials: true,
    methods: ['GET', 'HEAD', 'PATCH', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    hideOptionsRoute: true,
    maxAge: 60 * 60 * 24, // 1 day
  })
})
