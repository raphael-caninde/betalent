/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CLICKMAX_ENV: string
  readonly VITE_EDITOR_API_BASE_URL: string
  readonly VITE_EDITOR_BASE_URL: string
  readonly VITE_FUNNELS_API_BASE_URL: string
  readonly VITE_PAYMENT_URL: string
  readonly VITE_PAYMENTS_API_BASE_URL: string
  readonly VITE_PLATFORM_API_BASE_URL: string
  readonly VITE_PRODUCTS_1BASE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
