import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const __dirname = fileURLToPath(new URL(import.meta.url))

export default defineConfig({
  root: dirname(__dirname),
  test: {
    testTimeout: 15000,
    poolOptions: {
      threads: {
        singleThread: true,
      },
    },
    coverage: {
      provider: 'istanbul',
      reportsDirectory: './coverage',
      include: [
        'api/**/*.js',
        'web/**/*.js',
      ],
      exclude: [
        '**/node_modules/**',
        '.docker_data/**',
        '.github/**',
        '.pnpm-store/**',
        '.vscode/**',
        'cli/**',
        'doc/**',
        'ext/**',
        'gui/**',
        'lib/**',
        'log/**',
        'ops/**',
        'pkg/**',
        'poc/**',
        'web/checkout/**',
        'web/user/**',
        '**/migrations/**',
        '**/factories/**',
        '**/models/**',
        '**/seeds/**',
        '**/html/**',
        '**/coverage/**',
        '**/test/**',
      ],
    },
  },
})
