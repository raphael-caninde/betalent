import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { trace } from '@opentelemetry/api'
import { UAParser } from 'ua-parser-js'

export default class TelemetryMiddleware {
  public async handle(ctx: HttpContextContract, next: () => Promise<void>) {
    const span = trace.getActiveSpan()

    if (span) {
      span.setAttributes({
        'http.route': ctx.route?.pattern || 'unknown',
        'http.route.name': ctx.route?.name || 'unknown',
        'http.params': JSON.stringify(ctx.route?.params || {}),
        'http.query': JSON.stringify(ctx.request.qs()),
        'http.platform': ctx.request.header('platform') || 'unknown',
        'http.referer': ctx.request.header('referer') || 'unknown',
        'http.client_ip': ctx.request.ip(),
      })

      if (ctx.request.header('user-agent')) {
        const userAgent = UAParser(ctx.request.header('user-agent'))

        span.setAttributes({
          'http.user_agent.browser.name': userAgent.browser.name || 'unknown',
          'http.user_agent.browser.version': userAgent.browser.version || 'unknown',
          'http.user_agent.os.name': userAgent.os.name || 'unknown',
          'http.user_agent.os.version': userAgent.os.version || 'unknown',
        })
      }

      const originalSend = ctx.response.send.bind(ctx.response)

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ctx.response.send = (body: any) => {
        try {
          const status = ctx.response.response.statusCode

          if (status >= 400) {
            span.recordException(body)
            span.setAttribute('error', true)
          }
        } catch (error) {}

        return originalSend(body)
      }
    }

    await next()

    if (span) {
      // Atributos do usuário
      const user = ctx.auth.user

      if (user) {
        span.setAttribute('user.id', user.id)
        span.setAttribute('user.email', user.email)

        if ('role' in user) {
          span.setAttribute('user.role', user.role)
        }
      } else {
        span.setAttribute('user.id', 'anonymous')
      }
    }
  }
}
