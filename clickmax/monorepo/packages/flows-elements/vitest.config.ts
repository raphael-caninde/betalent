import path from 'node:path'
import { loadEnvFile } from 'node:process'
import { defineConfig } from 'vitest/config'

try {
  loadEnvFile(path.resolve(import.meta.dirname, '../../.env.test'))
} catch {}

try {
  loadEnvFile(path.resolve(import.meta.dirname, '../../.env'))
} catch {}

export default defineConfig({
  root: import.meta.dirname,
  esbuild: { target: 'ES2022' },
  test: {
    name: 'Flows Engine',
    testTimeout: 15000,
    include: ['**/*.test.ts'],
    coverage: {
      provider: 'istanbul',
      reportsDirectory: './coverage',
      reporter: ['cobertura', 'text'],
    },
    reporters: ['github-actions', 'verbose'],
  },
})
