import { defineConfig } from 'vitest/config'

export default defineConfig({
  root: import.meta.dirname,
  esbuild: { target: 'ES2022' },
  test: {
    name: 'Affiliates',
    testTimeout: 15000,
    passWithNoTests: true,
    coverage: {
      provider: 'istanbul',
      reportsDirectory: './coverage',
    },
  },
})
