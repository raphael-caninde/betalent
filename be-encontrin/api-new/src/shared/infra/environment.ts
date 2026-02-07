import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { StringEnum } from '@shared/core/schema/schemas.js'
import { type Static, Type } from '@sinclair/typebox'
import envSchema from 'env-schema'

const __dirname = fileURLToPath(new URL(import.meta.url))

export type LogLevelSchema = Static<typeof LogLevelSchema>
export const LogLevelSchema = StringEnum(['trace', 'debug', 'info', 'warn', 'error', 'fatal'], {
  default: 'trace',
})
export type EnvSchema = Static<typeof EnvSchema>
export const EnvSchema = StringEnum(['development', 'staging', 'production', 'test'], {
  default: 'development',
})

const Schema = Type.Object({
  ENV: EnvSchema,
  LOG_LEVEL: LogLevelSchema,
  HOST: Type.String(),
  PORT: Type.Integer({ minimum: 1, maximum: 65535 }),
  DATABASE_HOST: Type.String(),
  DATABASE_PORT: Type.Integer({ minimum: 1, maximum: 65535 }),
  DATABASE_USER: Type.String(),
  DATABASE_PASSWORD: Type.String(),
  DATABASE_DATABASE: Type.String(),
  DATABASE_SSL: Type.Boolean({ default: false }),
  REDIS_HOST: Type.String(),
  REDIS_PORT: Type.Integer({ minimum: 1, maximum: 65535 }),
  REDIS_TLS: Type.Boolean({ default: false }),
  AWS_ACCESS_KEY_ID: Type.String(),
  AWS_SECRET_ACCESS_KEY: Type.String(),
  AWS_REGION: Type.String(),
  AWS_S3_ENDPOINT: Type.Optional(Type.String()),
  AWS_S3_USERS_BUCKET: Type.String(),
  AWS_S3_USERS_URL: Type.String(),
  AWS_CLOUDFRONT_USERS_ID: Type.Optional(Type.String()),
  AWS_S3_CHATS_BUCKET: Type.String(),
  AWS_S3_CHATS_URL: Type.String(),
  AWS_CLOUDFRONT_CHATS_ID: Type.Optional(Type.String()),
  AWS_S3_EVENTS_BUCKET: Type.String(),
  AWS_S3_EVENTS_URL: Type.String(),
  AWS_CLOUDFRONT_EVENTS_ID: Type.Optional(Type.String()),
  GOOGLE_CLIENT_ID: Type.String(),
  GOOGLE_CLIENT_SECRET: Type.String(),
  APPLICATION_URL: Type.String(),
  ONESIGNAL_API_KEY: Type.String(),
  ONESIGNAL_APP_ID: Type.String(),
  APPLE_KEY_ID: Type.String(),
  APPLE_TEAM_ID: Type.String(),
  APPLE_CLIENT_ID: Type.String(),
  APPLE_PRIVATE_KEY: Type.String(),
})

export const Env = envSchema<Static<typeof Schema>>({
  schema: Schema,
  dotenv: {
    path: [process.env.VITEST && '.env.test', '.env']
      .filter((x): x is string => !!x)
      .map((p) => path.resolve(__dirname, '../../../../', p))
      .filter((p) => existsSync(p)),
  },
})
