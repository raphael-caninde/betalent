import { ClickmaxEnvSchema } from '@clickmax/envs'
import { StringEnum } from '@clickmax/models/base/schema'
import { type Static, Type } from '@sinclair/typebox'

/**
 * Internal header for internal requests
 */
export type InternalHeadersSchema = Static<typeof InternalHeadersSchema>
export const InternalHeadersSchema = Type.Object({
  CLICKMAX_INTERNAL_SECRET: Type.String({ minLength: 3 }),
  CLICKMAX_INTERNAL_HEADER: Type.String({ pattern: /^[a-z]{3,}$/gm.source }),
  CLICKMAX_INTERNAL_HEADER_OID: Type.String({ pattern: /^[a-z]{4,}$/gm.source }),
})

export type AuthorizePluginOptionsSchema = Static<typeof AuthorizePluginOptionsSchema>
export const AuthorizePluginOptionsSchema = Type.Composite([
  Type.Object({
    CLICKMAX_ENV: ClickmaxEnvSchema,

    // cookie settings
    CLICKMAX_API_COOKIE_NAME: Type.String(),
    CLICKMAX_API_COOKIE_SECRET: Type.String(),
    CLICKMAX_APP_COOKIE_DOMAIN: Type.String({ default: 'clickmax.localhost' }),
  }),

  InternalHeadersSchema,
])

export type DeviceKindSchema = Static<typeof DeviceKindSchema>
export const DeviceKindSchema = StringEnum(['ios', 'android', 'other'])

export type MobileInfoSchema = Static<typeof MobileInfoSchema>
export const MobileInfoSchema = Type.Object({
  deviceId: Type.String({ maxLength: 255 }),
  deviceKind: DeviceKindSchema,
  deviceName: Type.Optional(Type.String({ maxLength: 255 })),
  pushToken: Type.Optional(Type.String({ maxLength: 255 })),
})
