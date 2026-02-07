import { Env } from '@shared/infra/environment.js'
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
    }),
    cursor: Cursor,
  }),
  plugins: [
    new CamelCasePlugin({ maintainNestedObjectKeys: false }),
    new ParseJSONResultsPlugin(),
    new DeduplicateJoinsPlugin(),
  ],
})
