import { type Static, Type } from '@sinclair/typebox'

export type ClickmaxEnvSchema = Static<typeof ClickmaxEnvSchema>
export const ClickmaxEnvSchema = Type.Union(
  [
    Type.Literal('test'),
    Type.Literal('development'),
    Type.Literal('staging'),
    Type.Literal('prerelease'),
    Type.Literal('production'),
  ],
  { default: 'development' },
)

/**
 * Esquema de validação para um url **https only**
 */
export const HttpsSchema = Type.String({ pattern: /^https:\/\/.+$/.source })

/**
 * Esquema de validação para um url
 */
export const HttpSchema = Type.String({ pattern: /^https?:\/\/.+$/.source })
