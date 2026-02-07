import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Env } from '@shared/lib/environment.js'
import * as ZX from 'zx'

const __dirname = fileURLToPath(new URL(import.meta.url))

process.env.DATABASE_URL = `postgresql://${Env.DATABASE_USER}:${Env.DATABASE_PASSWORD}@${Env.DATABASE_HOST}:${Env.DATABASE_PORT}/${Env.DATABASE_DATABASE}`

try {
  const $ = ZX.$({
    cwd: path.resolve(__dirname, '../..'),
    stdio: 'inherit',
    env: process.env,
  })

  await $`pnpm db:reset -f`

  if (process.argv.includes('--cov')) {
    await $`pnpm vitest run --coverage`
  } else if (process.argv.includes('--ui')) {
    await $`pnpm vitest --ui --reporter html --api 30000`
  } else if (process.argv.includes('--ui-cov')) {
    await $`pnpm vitest --ui --coverage --reporter html --api 30000`
  } else {
    await $`pnpm vitest run`
  }
} catch (error) {}
