import path from 'node:path'
import { ClickmaxEnvSchema, fromSchema, HttpSchema } from '@clickmax/envs'
import { ClickmaxViteSentryOptions } from '@clickmax/sentry-web/options'
import { sentryVitePlugin } from '@sentry/vite-plugin'
import { Type } from '@sinclair/typebox'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vitejs.dev/config/
export default defineConfig(() => {
  const envs = fromSchema(
    Type.Composite([
      Type.Object({
        CLICKMAX_EDITOR3_HOST: Type.String(),
        CLICKMAX_EDITOR3_PORT: Type.Number(),
        CLICKMAX_ENV: ClickmaxEnvSchema,
        SENTRY_AUTH_TOKEN: Type.String(),
        SENTRY_ORG: Type.String(),
        SENTRY_PROJECT_MONOREPO_FRONTEND: Type.String(),
        VITE_CLICKMAX_ENV: ClickmaxEnvSchema,
        VITE_EDITOR_API_BASE_URL: HttpSchema,
        VITE_EDITOR3_API_BASE_URL: HttpSchema,
        VITE_EDITOR3_BASE_URL: HttpSchema,
        VITE_FUNNELS_API_BASE_URL: HttpSchema,
        VITE_PAYMENTS_API_BASE_URL: HttpSchema,
        VITE_PAYMENTS_BASE_URL: HttpSchema,
        VITE_PLATFORM_API_BASE_URL: HttpSchema,
        VITE_PRODUCTS_BASE_URL: HttpSchema,
        VITE_TEMIS_BASE_URL: HttpSchema,
      }),

      ClickmaxViteSentryOptions,
    ]),
  )

  // Assign envs from schema
  Object.assign(process.env, envs)

  const isRelease =
    envs.VITE_CLICKMAX_ENV === 'production' ||
    envs.VITE_CLICKMAX_ENV === 'staging' ||
    envs.VITE_CLICKMAX_ENV === 'prerelease'

  return {
    plugins: [
      react({
        babel: {
          parserOpts: {
            plugins: ['decorators-legacy', 'classProperties'],
          },
        },
      }),
      sentryVitePlugin({
        org: envs.SENTRY_ORG,
        project: envs.SENTRY_PROJECT_MONOREPO_FRONTEND,
        authToken: envs.SENTRY_AUTH_TOKEN,
        release: {
          create: isRelease,
          name: envs.VITE_BUILD_ID,
          deploy: {
            env: envs.VITE_CLICKMAX_ENV,
          },
        },
        silent: !isRelease,
        telemetry: false,
        sourcemaps: {
          filesToDeleteAfterUpload: isRelease ? ['**/*.map'] : undefined,
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src/'),
      },
    },
    server: {
      host: envs.CLICKMAX_EDITOR3_HOST,
      port: envs.CLICKMAX_EDITOR3_PORT,
      allowedHosts: ['host.docker.internal'],
    },
    mode: isRelease ? 'production' : 'development',
    build: {
      cssCodeSplit: true,
      sourcemap: true,
    },
  }
})
