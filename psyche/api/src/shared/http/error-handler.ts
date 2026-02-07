import type { FastifyInstance } from 'fastify'
import { FastifyPlugin } from './fastify-plugin.js'

import { translateError } from '@shared/lib/translate-error.js'
import i18next from 'i18next'
import Backend from 'i18next-fs-backend'
import * as i18nextMiddleware from 'i18next-http-middleware'

export interface ErrorHandlerInstance extends FastifyInstance {}

export class ErrorHandlerPlugin extends FastifyPlugin<ErrorHandlerInstance> {
  override encapsulate = false

  protected override async plugin(scope: ErrorHandlerInstance) {
    i18next
      .use(Backend)
      .use(i18nextMiddleware.LanguageDetector)
      .init({
        backend: {
          loadPath: 'src/locales/{{lng}}/{{ns}}.json',
          addPath: 'src/locales/{{lng}}/{{ns}}.missing.json',
        },
        fallbackLng: 'pt-BR',
        preload: ['pt-BR', 'en-US'],
        saveMissing: true,
      })

    scope.addHook('onRequest', (request, reply, next) => {
      i18nextMiddleware.handle(i18next)(request, reply, next)
    })

    scope.setErrorHandler(async (error, request, reply) => {
      const errorResponse = await translateError(error, request)
      const statusCode = error.statusCode || 500

      if (!request.i18n.exists(error.message)) {
        scope.log.error({
          error: error,
          message: `An unknown error occurred: ${error.message}`,
        })
      }

      return reply.status(statusCode).send(errorResponse)
    })
  }
}

export class MissingParameter extends Error {
  constructor(param: string) {
    super(`Missing parameter: ${param}`)
    this.name = 'MissingParameter'
  }
}
