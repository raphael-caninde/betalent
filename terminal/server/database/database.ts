import { CamelCasePlugin, DeduplicateJoinsPlugin, Kysely, ParseJSONResultsPlugin, PostgresDialect } from 'kysely'
import pg from 'pg'
import Cursor from 'pg-cursor'
import type { DB } from './types'

export function initDatabase({ poolConfig }: { poolConfig: pg.PoolConfig }) {
  const db = new Kysely<DB>({
    dialect: new PostgresDialect({
      pool: new pg.Pool(poolConfig),
      cursor: Cursor,
    }),
    plugins: [
      new CamelCasePlugin({ maintainNestedObjectKeys: false }),
      new ParseJSONResultsPlugin(),
      new DeduplicateJoinsPlugin(),
    ],
  })
  return db
}
