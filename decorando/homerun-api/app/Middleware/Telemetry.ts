import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { trace } from '@opentelemetry/api'
import { UAParser } from 'ua-parser-js'

export default class TelemetryMiddleware {
  public async handle(ctx: HttpContextContract, next: () => Promise<void>) {
    const span = trace.getActiveSpan()

    if (span) {
      // Atributos da rota
      span.setAttribute('http.route.name', ctx.route?.name || 'unknown')
      span.setAttribute('http.params', JSON.stringify(ctx.route?.params || {}))
      span.setAttribute('http.query', JSON.stringify(ctx.request.qs()))
      if (ctx.request.header('user-agent')) {
        const userAgent = UAParser(ctx.request.header('user-agent'))
        span.setAttribute('http.user_agent.browser.name', userAgent.browser.name || 'unknown')
        span.setAttribute('http.user_agent.browser.version', userAgent.browser.version || 'unknown')
        span.setAttribute('http.user_agent.os.name', userAgent.os.name || 'unknown')
        span.setAttribute('http.user_agent.os.version', userAgent.os.version || 'unknown')
      }
      span.setAttribute('http.platform', ctx.request.header('platform') || 'unknown')
      span.setAttribute('http.referer', ctx.request.header('referer') || 'unknown')
      span.setAttribute('http.client_ip', ctx.request.ip())

      const originalSend = ctx.response.send.bind(ctx.response)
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
        span.setAttribute('user.email', user.email || 'unknown')
        if ('appFreeAccess' in user && user.appFreeAccess) {
          span.setAttribute('user.appFreeAccess', user.appFreeAccess.toISODate() || 'unknown')
        }
      } else {
        span.setAttribute('user.id', 'anonymous')
      }
    }
  }
}
