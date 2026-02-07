import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const __dirname = fileURLToPath(new URL(import.meta.url))

export default defineConfig({
  root: dirname(__dirname),
  test: {
    name: 'webhooks',
    testTimeout: 15000,
    threads: false,
    poolOptions: {
      threads: {
        singleThread: true,
      },
    },
    coverage: {
      provider: 'istanbul',
      reportsDirectory: './coverage',
      exclude: ['html/**', 'test/**'],
    },
  },
})
