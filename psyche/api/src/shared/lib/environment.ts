import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { EnvSchema, LogLevelSchema } from '@shared/database/utils.js'
import { type Static, Type } from '@sinclair/typebox'
import envSchema from 'env-schema'

const __dirname = fileURLToPath(new URL(import.meta.url))

const Schema = Type.Object({
  ENV: EnvSchema,

  LOG_LEVEL: LogLevelSchema,

  HOST: Type.String(),
  PORT: Type.Integer({ minimum: 1, maximum: 65535 }),

  API_URL: Type.String(),

  DATABASE_HOST: Type.String(),
  DATABASE_PORT: Type.Integer({ minimum: 1, maximum: 65535 }),
  DATABASE_USER: Type.String(),
  DATABASE_PASSWORD: Type.String(),
  DATABASE_DATABASE: Type.String(),
  DATABASE_SSL: Type.Boolean({ default: false }),

  REDIS_HOST: Type.String(),
  REDIS_PORT: Type.Integer({ minimum: 1, maximum: 65535 }),
  REDIS_TLS: Type.Boolean({ default: false }),

  RABBITMQ_URL: Type.Optional(Type.String()),

  QDRANT_URL: Type.String(),
  QDRANT_API_KEY: Type.String(),

  AWS_ACCESS_KEY_ID: Type.String(),
  AWS_SECRET_ACCESS_KEY: Type.String(),
  AWS_REGION: Type.String(),
  AWS_S3_ENDPOINT: Type.Optional(Type.String()),

  AWS_S3_BUCKET_USER: Type.String(),
  AWS_S3_URL_USER: Type.String(),
  AWS_CLOUDFRONT_USER_ID: Type.Optional(Type.String()),

  AWS_S3_BUCKET_ORGANIZATION: Type.String(),
  AWS_S3_URL_ORGANIZATION: Type.String(),
  AWS_CLOUDFRONT_ORGANIZATION_ID: Type.Optional(Type.String()),

  OPENAI_API_KEY: Type.String(),
  OPENAI_ENTERPRISE_API_KEY: Type.String(),

  RATE_LIMIT_BYPASS_TOKEN: Type.String(),

  INTERNAL_TOKEN_HEADER: Type.String(),
  INTERNAL_TOKEN_SECRET: Type.String(),

  AXIOM_API_TOKEN: Type.String(),
  AXIOM_DATASET: Type.String(),

  LETTA_BASE_URL: Type.String(),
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
