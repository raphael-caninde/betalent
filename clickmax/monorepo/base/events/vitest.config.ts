import fs from 'node:fs'
import path from 'node:path'
import { loadEnvFile } from 'node:process'
import { defineConfig } from 'vitest/config'

const envFile = path.resolve(import.meta.dirname, '.env')

if (fs.existsSync(envFile)) {
  loadEnvFile(envFile)
}

export default defineConfig({
  root: import.meta.dirname,
  esbuild: { target: 'ES2022' },
  test: {
    name: 'base-events',
    testTimeout: 15000,
    coverage: {
      provider: 'istanbul',
      reportsDirectory: './coverage',
      reporter: ['text', 'html', 'clover', 'json', 'cobertura'],
    },
  },
})
