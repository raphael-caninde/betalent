import { Env } from '@shared/lib/environment.js'
import {
  CamelCasePlugin,
  DeduplicateJoinsPlugin,
  Kysely,
  ParseJSONResultsPlugin,
  PostgresDialect,
} from 'kysely'
import pg from 'pg'
import Cursor from 'pg-cursor'
import type { DB } from './types.js'

export const db = new Kysely<DB>({
  dialect: new PostgresDialect({
    pool: new pg.Pool({
      user: Env.DATABASE_USER,
      password: Env.DATABASE_PASSWORD,
      host: Env.DATABASE_HOST,
      port: Env.DATABASE_PORT,
      database: Env.DATABASE_DATABASE,
      ssl: Env.DATABASE_SSL
        ? {
            rejectUnauthorized: false,
          }
        : undefined,
    }),
    cursor: Cursor,
  }),
  plugins: [
    new CamelCasePlugin({ maintainNestedObjectKeys: true }),
    new ParseJSONResultsPlugin(),
    new DeduplicateJoinsPlugin(),
  ],
})
