import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/entrypoint.ts'],
  sourcemap: true,
  clean: true,
  format: ['esm'],
})
