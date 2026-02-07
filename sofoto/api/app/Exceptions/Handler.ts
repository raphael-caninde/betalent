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

import { Exception } from '@adonisjs/core/build/standalone'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import HttpExceptionHandler from '@ioc:Adonis/Core/HttpExceptionHandler'
import Logger from '@ioc:Adonis/Core/Logger'
import { trace } from '@opentelemetry/api'

export default class ExceptionHandler extends HttpExceptionHandler {
  constructor() {
    super(Logger)
  }

  public async handle(
    error: Exception & Record<string, Record<string, string>>,
    ctx: HttpContextContract
  ) {
    if (error.status === 422) {
      return ctx.response.status(error.status).send({
        code: 'BAD_REQUEST',
        message: (() => {
          if (error['messages']?.errors?.length) {
            const newError = error['messages']?.errors[0] as unknown as {
              field: string
              message: string
              rule: string
            }

            return newError.message
          }

          return error.message
        })(),
        status: error.status,
        errors: error['messages']?.errors ? error['messages']?.errors : '',
      })
    }

    if (error.code === 'E_ROUTE_NOT_FOUND') {
      return ctx.response.status(error.status).send({
        code: 'E_ROUTE_NOT_FOUND',
        message: error.message.replace('E_ROUTE_NOT_FOUND: ', ''),
        status: error.status,
      })
    }

    return super.handle(error, ctx)
  }

  public report(error: Error, ctx: HttpContextContract) {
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
