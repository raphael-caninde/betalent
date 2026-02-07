/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_USER_BASE_URL: string
  readonly VITE_ADMIN_BASE_URL: string
  readonly VITE_ADMIN_API_BASE_URL: string
  readonly VITE_PLATFORM_BASE_URL: string
  readonly VITE_TEMIS_BASE_URL: string
  // more env variables...
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
