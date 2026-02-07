import { DateTime } from 'luxon'
import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { hasClientPaidClasses } from 'App/Repositories/Client/ClientRepository'
import Client from 'App/Models/Client'
import { trace } from '@opentelemetry/api'

export async function validateAppAccess(
  user: Client,
  request: HttpContextContract['request'],
  response: HttpContextContract['response']
): Promise<boolean> {
  const today = DateTime.now().toISODate()
  const hasExpiredAccess = user.appFreeAccess?.toISODate()! < today
  const isApp = request.header('platform') === 'app'
  const hasPaidClasses = await hasClientPaidClasses(user)

  if (hasExpiredAccess && isApp && !hasPaidClasses) {
    try {
      const span = trace.getActiveSpan()

      if (span) {
        span.addEvent('app_access_blocked', {
          'user.id': user.id,
          'user.email': user.email || 'unknown',
          'app_access.expiration_date': user.appFreeAccess?.toISODate() || 'unknown',
          'app_access.blocked': true,
          'app_access.reason': 'expired_free_access',
        })
      }
    } catch (error) {
      console.error('Error logging app access block:', error)
    }

    response.forbidden({
      message: 'Periodo de teste expirado',
    })
    return false
  }

  return true
}
