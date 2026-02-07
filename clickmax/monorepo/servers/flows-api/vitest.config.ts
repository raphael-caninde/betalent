import { defineConfig } from 'vitest/config'

export default defineConfig({
  root: import.meta.dirname,
  esbuild: { target: 'ES2022' },
  test: {
    name: 'Flows Api',
    testTimeout: 15000,
    coverage: {
      provider: 'istanbul',
      reportsDirectory: './coverage',
      reporter: ['cobertura', 'text'],
    },
  },
})
