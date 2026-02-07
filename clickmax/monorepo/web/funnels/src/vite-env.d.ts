/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_PLATFORM_BASE_URL: string
  readonly VITE_PLATFORM_API_BASE_URL: string
  readonly VITE_PRODUCTS_BASE_URL: string
  readonly VITE_FUNNELS_API_BASE_URL: string
  readonly VITE_CRM_BASE_URL: string
  readonly VITE_PAYMENTS_API_BASE_URL: string
  readonly VITE_FLOWS_API_BASE_URL: string
  readonly VITE_USER_BASE_URL: string
  // more env variables...
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
