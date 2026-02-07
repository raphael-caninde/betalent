import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default ({ mode }) => {
  return defineConfig({
    plugins: [react()],
    base: '',
    build: {
      outDir: './build',
    },
    server: {
      host: '0.0.0.0',
      port: '3000',
    },
  })
}
