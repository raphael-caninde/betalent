import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const __dirname = fileURLToPath(new URL(import.meta.url))

export default defineConfig({
  root: dirname(__dirname),
  test: {
    name: 'products',
    testTimeout: 15000,
    globalSetup: './test.config.js',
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
