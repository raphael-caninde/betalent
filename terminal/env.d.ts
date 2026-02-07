import type { ZodTypeAny } from 'zod/v4'
import type { initDatabase } from './server/database/database'

declare module 'h3' {
  interface H3EventContext {
    db: ReturnType<typeof initDatabase>
    responseSchema?: ZodTypeAny
  }
}

export {}
