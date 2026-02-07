/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_USER_BASE_URL: string
  readonly VITE_FLOWS_API_BASE_URL: string
  readonly VITE_CRM_BASE_URL: string
  readonly VITE_PRODUCTS_BASE_URL: string
  readonly VITE_EDITOR_API_BASE_URL: string
  // more env variables...
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
