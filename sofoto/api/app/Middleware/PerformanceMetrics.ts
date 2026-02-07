/* eslint-disable no-console */
import { randomUUID } from 'crypto'
import { PerformanceObserver, performance } from 'perf_hooks'

import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { trace } from '@opentelemetry/api'

export default class PerformanceMetricsMiddleware {
  private static perfObserver: PerformanceObserver

  static {
    // Observer para GC events
    this.perfObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const span = trace.getActiveSpan()

        if (span && entry.entryType === 'gc') {
          span.addEvent('gc_event', {
            'gc.type': entry.entryType,
            'gc.duration_ms': entry.duration,
            'gc.start_time': entry.startTime,
          })
        }
      }
    })

    this.perfObserver.observe({ entryTypes: ['gc', 'measure'] })
  }

  public async handle(ctx: HttpContextContract, next: () => Promise<void>) {
    const span = trace.getActiveSpan()

    // Gera um ID único para a requisição se não existir
    const requestId = ctx.request.header('x-request-id') || randomUUID()

    if (span) {
      span.setAttribute('request.id', requestId)

      // Event Loop Lag
      const startEventLoop = performance.now()

      setImmediate(() => {
        const eventLoopLag = performance.now() - startEventLoop

        span.setAttribute('performance.event_loop_lag_ms', eventLoopLag)

        if (eventLoopLag > 10) {
          span.addEvent('high_event_loop_lag', {
            // eslint-disable-next-line camelcase
            lag_ms: eventLoopLag,
            severity: eventLoopLag > 100 ? 'critical' : 'warning',
          })
        }
      })
    }

    const markStart = `request-${requestId}-start`
    const markEnd = `request-${requestId}-end`
    const measureName = `request-${requestId}-duration`

    try {
      performance.mark(markStart)

      await next()

      performance.mark(markEnd)

      // Verifica se as marcas existem antes de medir
      const startMark = performance.getEntriesByName(markStart, 'mark')
      const endMark = performance.getEntriesByName(markEnd, 'mark')

      if (startMark.length > 0 && endMark.length > 0) {
        performance.measure(measureName, markStart, markEnd)

        if (span) {
          const measure = performance.getEntriesByName(measureName, 'measure')[0]

          if (measure) {
            span.setAttribute('performance.precise_duration_ms', measure.duration)
          }
        }
      }
    } catch (error) {
      if (span) {
        span.recordException(error)
        span.setAttribute('performance.error', true)
      }
      throw error
    } finally {
      // Cleanup seguro - só limpa se existir
      try {
        if (performance.getEntriesByName(markStart, 'mark').length > 0) {
          performance.clearMarks(markStart)
        }

        if (performance.getEntriesByName(markEnd, 'mark').length > 0) {
          performance.clearMarks(markEnd)
        }

        if (performance.getEntriesByName(measureName, 'measure').length > 0) {
          performance.clearMeasures(measureName)
        }
      } catch (cleanupError) {
        // Ignora erros de cleanup
        console.warn('Performance cleanup error:', cleanupError.message)
      }
    }
  }
}
