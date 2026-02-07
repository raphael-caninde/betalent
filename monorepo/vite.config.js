import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import { VitePluginFonts } from 'vite-plugin-fonts'
import path from 'path'

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                'resources/js/app.js',
                'resources/css/simulator.css',
                'resources/css/lp.css',
                'resources/js/lp.js',
                'resources/js/address.js',
                'resources/css/filament/admin/theme.css'
            ],
            refresh: true,
        }),
        VitePluginFonts({
            google: {
              families: ['Source Sans Pro'],
            },
        }),
    ],
    resolve: {
        alias: {
            '~bootstrap': path.resolve(__dirname, 'node_modules/bootstrap/dist'),
            "@": "/resources/js"
        }
    },
});
