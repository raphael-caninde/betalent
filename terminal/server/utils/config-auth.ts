import { PostgresDialect } from 'kysely'
import type { RuntimeConfig } from 'nuxt/schema'
import { Pool } from 'pg'

export function getDialectBetterAuth(env: RuntimeConfig['env']) {
  if (
    !env.DATABASE_USER ||
    !env.DATABASE_PASSWORD ||
    !env.DATABASE_HOST ||
    !env.DATABASE_PORT ||
    !env.DATABASE_DATABASE
  ) {
    throw new Error('Missing database environment variables!')
  }

  const connectionString =
    `postgresql://${env.DATABASE_USER}` +
    `:${env.DATABASE_PASSWORD}` +
    `@${env.DATABASE_HOST}` +
    `:${env.DATABASE_PORT}` +
    `/${env.DATABASE_DATABASE}`

  return new PostgresDialect({
    pool: new Pool({ connectionString }),
  })
}
