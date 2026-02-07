/*
|--------------------------------------------------------------------------
| Validating Environment Variables
|--------------------------------------------------------------------------
|
| In this file we define the rules for validating environment variables.
| By performing validation we ensure that your application is running in
| a stable environment with correct configuration values.
|
| This file is read automatically by the framework during the boot lifecycle
| and hence do not rename or move this file to a different location.
|
*/

import Env from '@ioc:Adonis/Core/Env'

export default Env.rules({
  HOST: Env.schema.string({ format: 'host' }),
  PORT: Env.schema.number(),
  APP_KEY: Env.schema.string(),
  APP_NAME: Env.schema.string(),
  DRIVE_DISK: Env.schema.enum(['local'] as const),
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),

  DB_CONNECTION: Env.schema.string(),
  MYSQL_HOST: Env.schema.string({ format: 'host' }),
  MYSQL_PORT: Env.schema.number(),
  MYSQL_USER: Env.schema.string(),
  MYSQL_PASSWORD: Env.schema.string.optional(),
  MYSQL_DB_NAME: Env.schema.string(),

  S3_KEY: Env.schema.string(),
  S3_SECRET: Env.schema.string(),
  S3_REGION: Env.schema.string(),
  S3_ENDPOINT: Env.schema.string.optional(),

  S3_BUCKET_PREVIEW: Env.schema.string(),
  S3_BUCKET_TREATED: Env.schema.string(),
  S3_BUCKET_PROFILE: Env.schema.string(),

  CLOUDFRONT_DISTRIBUTION_ID: Env.schema.string.optional(),

  MERCADO_PAGO_TOKEN: Env.schema.string(),
  MERCADO_PAGO_URL: Env.schema.string(),

  FRONT_URL: Env.schema.string(),
  ADMIN_URL: Env.schema.string(),

  BULL_REDIS_HOST: Env.schema.string(),
  BULL_REDIS_PORT: Env.schema.number(),
  BULL_REDIS_PASSWORD: Env.schema.string.optional(),

  SENDGRID_API_KEY: Env.schema.string(),
  TEMPLATE_FORGOT_PASSWORD: Env.schema.string(),
  TEMPLATE_ORDER_DELIVERED: Env.schema.string(),
  TEMPLATE_ORDER_RECEIVED: Env.schema.string(),
  TEMPLATE_PAYMENT_RECEIVED: Env.schema.string(),
  TEMPLATE_ORDER_RECEIVED_PHYSICAL: Env.schema.string(),
  TEMPLATE_ORDER_DELIVERED_PHYSICAL: Env.schema.string(),
  TEMPLATE_ORDER_RECEIVED_WITH_IMAGES: Env.schema.string(),

  INTERBANK_API: Env.schema.string(),

  N8N_WEBHOOK_URL: Env.schema.string(),
  N8N_AUTH_USERNAME: Env.schema.string(),
  N8N_AUTH_PASSWORD: Env.schema.string(),

  NYCKEL_CLIENT_ID: Env.schema.string(),
  NYCKEL_CLIENT_SECRET: Env.schema.string(),
  NYCKEL_BASE_URL: Env.schema.string(),

  GOOGLE_CLIENT_ID: Env.schema.string(),
  GOOGLE_CLIENT_SECRET: Env.schema.string(),
  GOOGLE_REDIRECT_URI: Env.schema.string(),
  GOOGLE_DEVELOPER_KEY: Env.schema.string(),
})
