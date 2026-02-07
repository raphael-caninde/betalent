import path from 'node:path'
import { fromSchema } from '@clickmax/envs'
import { Type } from '@sinclair/typebox'
import { defineConfig } from 'prisma/config'

// Some prisma commands do not need a database URL
const envs = fromSchema(
  Type.Partial(
    Type.Object({
      CLICKMAX_DB_URL: Type.String({ format: 'uri' }),
    }),
  ),
)

if (!envs.CLICKMAX_DB_URL) {
  // biome-ignore lint/suspicious/noConsole: cli tool
  console.warn('CLICKMAX_DB_URL is not set. Some Prisma commands may not work correctly')
}

//@ts-expect-error - Assigns the environment variables from the schema
Object.assign(process.env, envs)

export default defineConfig({
  schema: path.resolve(import.meta.dirname, 'prisma'),
})
