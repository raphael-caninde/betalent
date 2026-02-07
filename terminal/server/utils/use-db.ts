import { initDatabase } from '../database/database'

let db: ReturnType<typeof initDatabase>

export function useDb() {
  const { env } = useRuntimeConfig()
  if (!db) {
    db = initDatabase({
      poolConfig: {
        user: env.DATABASE_USER,
        host: env.DATABASE_HOST,
        database: env.DATABASE_DATABASE,
        password: env.DATABASE_PASSWORD,
        port: env.DATABASE_PORT,
        ssl: env.DATABASE_SSL ? { rejectUnauthorized: false } : undefined,
      },
    })
  }
  return db
}
