import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['./lib'],
  dts: true,
  format: ['cjs'],
  clean: true,
  splitting: false,
})
