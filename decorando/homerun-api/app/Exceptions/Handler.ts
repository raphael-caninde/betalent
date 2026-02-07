/*
|--------------------------------------------------------------------------
| Http Exception Handler
|--------------------------------------------------------------------------
|
| AdonisJs will forward all exceptions occurred during an HTTP request to
| the following class. You can learn more about exception handling by
| reading docs.
|
| The exception handler extends a base `HttpExceptionHandler` which is not
| mandatory, however it can do lot of heavy lifting to handle the errors
| properly.
|
*/

import Logger from '@ioc:Adonis/Core/Logger'
import HttpExceptionHandler from '@ioc:Adonis/Core/HttpExceptionHandler'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { trace } from '@opentelemetry/api'

export default class ExceptionHandler extends HttpExceptionHandler {
  protected statusPages = {
    '403': 'errors/unauthorized',
    '404': 'errors/not-found',
    '500..599': 'errors/server-error',
  }

  constructor() {
    super(Logger)
  }

  public report(error: any, ctx: HttpContextContract) {
    const span = trace.getActiveSpan()

    if (span) {
      // Adiciona informações do erro ao span existente
      span.recordException(error)
      span.setStatus({ code: 2, message: error.message })
      span.setAttribute('error', true)
      span.setAttribute('error.type', error.constructor.name)

      // Atributos do usuário se não foram definidos ainda
      const user = ctx.auth.user
      if (user) {
        span.setAttribute('user.id', user.id)
        span.setAttribute('user.email', user.email || 'unknown')
      }
    }

    super.report(error, ctx)
  }
}
