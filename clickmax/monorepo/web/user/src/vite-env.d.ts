/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_PLATFORM_BASE_URL: string
  readonly VITE_PRODUCTS_BASE_URL: string
  readonly VITE_FUNNELS_API_BASE_URL: string
  readonly VITE_FUNNELS_BASE_URL: string
  readonly VITE_CRM_BASE_URL: string
  readonly VITE_PAYMENTS_API_BASE_URL: string
  readonly VITE_PAYMENTS_BASE_URL: string
  readonly VITE_FLOWS_API_BASE_URL: string
  readonly VITE_TEMIS_BASE_URL: string
  readonly VITE_FLOWS_API_BASE_URL: string
  readonly VITE_IGAMING_API_BASE_URL: string
  readonly VITE_EDITOR_OLD_BASE_URL: string
  readonly VITE_EDITOR_BASE_URL: string
  readonly VITE_EDITOR3_BASE_URL: string
  readonly VITE_PUBLIC_CLICKMAX_FUNNEL_EDITOR: string
  readonly VITE_FLOWS_BASE_URL: string
  // more env variables...
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
