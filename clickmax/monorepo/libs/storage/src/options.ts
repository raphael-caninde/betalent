import { HttpsSchema } from '@clickmax/models/base/schema'
import { type Static, Type } from '@sinclair/typebox'

export type StoragePluginOptionsSchema = Static<typeof StoragePluginOptionsSchema>
export const StoragePluginOptionsSchema = Type.Object({
  // Used for local caddy
  CLICKMAX_LIB_S3_ENDPOINT: Type.Optional(HttpsSchema),

  CLICKMAX_LIB_S3_AVATARS: Type.String(),
  CLICKMAX_LIB_S3_KEY: Type.String(),
  CLICKMAX_LIB_S3_PROJECTS_DISTRIBUTION_ID: Type.String(),
  CLICKMAX_LIB_S3_PROJECTS_URL: HttpsSchema,
  CLICKMAX_LIB_S3_PROJECTS: Type.String(),
  CLICKMAX_LIB_S3_REGION: Type.String(),
  CLICKMAX_LIB_S3_SECRET: Type.String(),
})
