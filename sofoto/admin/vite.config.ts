/// <reference types="vitest" />
import react from '@vitejs/plugin-react'
import path from 'path'
import { defineConfig } from 'vite'
import svgr from 'vite-plugin-svgr'

// https://vitejs.dev/config/
export default defineConfig({
	resolve: {
		alias: {
			'@/atoms': path.resolve(__dirname, './src/components/atoms'),
			'@/molecules': path.resolve(__dirname, './src/components/molecules'),
			'@/organisms': path.resolve(__dirname, './src/components/organisms'),
			'@': path.resolve(__dirname, './src'),
		},
	},
	optimizeDeps: {
		exclude: ['exifr'],
	},
	plugins: [react(), svgr({})],
	define: {
		'process.env': {},
	},
	test: {
		globals: true,
		environment: 'jsdom',
		exclude: ['node_modules', 'dist', '.idea', '.git', '.cache'],
		setupFiles: ['src/test/setup.ts'],
	},
})
