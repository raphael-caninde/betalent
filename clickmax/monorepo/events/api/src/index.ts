import { event } from '@clickmax/base-events'
import { EmailSchema, StringEnum, Uuid } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

/**
 * Evento disparado quando um user é criado
 */
export const UserCreatedV1 = event('user.created.v1', {
  id: Uuid,
  firstName: Type.String(),
  lastName: Type.String(),
  email: EmailSchema,
})

/**
 * Evento disparado quando o usuário atualiza os dados pessoais
 */
export const UserEmailUpdatedV1 = event('user.emailUpdated.v1', {
  id: Uuid,
  email: EmailSchema,
})

export type NotificationSchema = Static<typeof NotificationSchema>
export const NotificationSchema = Type.Partial(
  Type.Object({
    title: Type.String(),
    subtitle: Type.String(),
    body: Type.String(),
    priority: StringEnum(['default', 'normal', 'high']),
    interruptionLevel: StringEnum(['active', 'critical', 'passive', 'time-sensitive']),
    icon: Type.String(),
    richContent: Type.Partial(
      Type.Object({
        image: Type.String(),
      }),
    ),
  }),
)

/**
 * Evento disparado quando precisa notificar um usuário pelo aplicativo mobile.
 */
export const UserMobileNotifyV1 = event('user.mobile.notify.v1', {
  id: Uuid,
  notifications: Type.Array(NotificationSchema),
})
