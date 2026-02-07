import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vitest/config'

const __dirname = fileURLToPath(new URL(import.meta.url))

export default defineConfig({
  root: join(dirname(__dirname)),
  esbuild: { target: 'ES2022' },
  test: {
    name: 'Turing',
    testTimeout: 15000,
    coverage: {
      provider: 'istanbul',
      reportsDirectory: './coverage',
      exclude: ['html/**', 'test/**'],
      include: ['src/**'],
    },
  },
  plugins: [tsconfigPaths()],
})
