import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const __dirname = fileURLToPath(new URL(import.meta.url))

export default defineConfig({
  root: dirname(__dirname),
  test: {
    name: 'api',
    testTimeout: 15000,
    poolOptions: {
      forks: {
        singleFork: true,
      },
    },
    coverage: {
      provider: 'istanbul',
      reportsDirectory: './coverage',
      exclude: ['html/**', 'test/**'],
    },
  },
})
