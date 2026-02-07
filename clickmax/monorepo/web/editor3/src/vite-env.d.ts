/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly CLICKMAX_EDITOR3_HOST: string
  readonly CLICKMAX_EDITOR3_PORT: number
  readonly CLICKMAX_ENV: 'test' | 'development' | 'staging' | 'prerelease' | 'production'
  readonly SENTRY_AUTH_TOKEN: string
  readonly SENTRY_ORG: string
  readonly SENTRY_PROJECT_MONOREPO_FRONTEND: string
  readonly VITE_CLICKMAX_ENV: 'test' | 'development' | 'staging' | 'prerelease' | 'production'
  readonly VITE_EDITOR_API_BASE_URL: string
  readonly VITE_EDITOR3_API_BASE_URL: string
  readonly VITE_EDITOR3_BASE_URL: string
  readonly VITE_FUNNELS_API_BASE_URL: string
  readonly VITE_PAYMENTS_API_BASE_URL: string
  readonly VITE_PAYMENTS_BASE_URL: string
  readonly VITE_PLATFORM_API_BASE_URL: string
  readonly VITE_PRODUCTS_BASE_URL: string
  readonly VITE_TEMIS_BASE_URL: string
  readonly VITE_CLICKMAX_SENTRY_DSN: string
  readonly VITE_CLICKMAX_TRACES_PROXY_URL: string
  readonly VITE_BUILD_ID: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
