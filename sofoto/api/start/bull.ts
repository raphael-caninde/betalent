/*
|--------------------------------------------------------------------------
| Preloaded File
|--------------------------------------------------------------------------
|
| Any code written inside this file will be executed during the application
| boot.
|
*/

import Application from '@ioc:Adonis/Core/Application'
import Bull, { JobsOptions } from '@ioc:Rocketseat/Bull'
import { ROOT_CONTEXT, context, defaultTextMapGetter, propagation, trace } from '@opentelemetry/api'

import VerifyPayments from 'App/Jobs/InterBankVerifyPayments/VerifyPayments'
import NyckelToken from 'App/Jobs/NyckelToken/NyckelToken'

Bull.process()

if (
  ![Application.makePath('ace'), Application.makePath('test.ts')].includes(
    process.mainModule?.filename || ''
  )
) {
  Bull.schedule(new VerifyPayments().key, {}, 60 * 1000, { repeat: { every: 60 * 1000 } })
  Bull.schedule(new NyckelToken().key, {}, 1000, { repeat: { every: 60 * 1000 } })
  Bull.process()
}

function textMapSetter<T>(data: T, value: string) {
  if (!data || !value) {
    return
  }

  data['otelExternalTraceId'] = value
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function textMapGetter<T extends Record<string, any>>(data: T) {
  if (!data) {
    return undefined
  }

  return data['otelExternalTraceId']
}

if (Bull?.constructor?.prototype?.add) {
  const originalAdd = Bull.constructor.prototype.add

  Bull.constructor.prototype.add = async function <T>(
    name: string,
    data: T,
    jobOptions?: JobsOptions
  ) {
    const tracer = trace.getTracer('default')
    const activeSpan = trace.getSpan(context.active())
    const ctx = activeSpan ? context.active() : ROOT_CONTEXT
    const span = tracer.startSpan(
      activeSpan ? `bull add ${name}` : `bull cron ${name}`,
      undefined,
      ctx
    )
    const spanCtx = trace.setSpan(ctx, span)

    if (data) {
      propagation.inject(spanCtx, data, {
        set(carrier, _key, value) {
          textMapSetter(carrier, value)
        },
      })
    }
    span.setAttribute('bull.name', name)

    let response

    try {
      response = await originalAdd.apply(this, [name, data, jobOptions])
    } catch (error) {
      span.recordException(error)
      span.end()
      throw error
    }

    span.setAttribute('bull.id', response.id)
    span.end()

    return response
  }
}

if (Bull.queues) {
  for (const queue of Object.values(Bull.queues)) {
    const originalHandle = queue?.instance?.handle

    if (originalHandle) {
      queue.instance.handle = async (job) => {
        const tracer = trace.getTracer('default')
        const ctx = propagation.extract(context.active(), job.data, {
          get(carrier) {
            return textMapGetter(carrier)
          },
          keys: defaultTextMapGetter.keys,
        })
        const span = tracer.startSpan('job-process', undefined, ctx)
        const spanCtx = trace.setSpan(context.active(), span)

        job.log(`Trace id: ${span.spanContext()?.traceId}`)

        propagation.inject(spanCtx, job.data, {
          set(carrier, _key, value) {
            textMapSetter(carrier, value)
          },
        })

        span.setAttributes({
          'bull.id': job.id,
          'bull.name': job.name,
          'bull.attempt': job.attemptsMade,
        })

        let response

        try {
          await context.with(spanCtx, async () => {
            response = await originalHandle.call(this, job)
          })
        } catch (error) {
          span.recordException(error)
          span.end()
          throw error
        }

        span.end()

        return response
      }
    }
  }
}
