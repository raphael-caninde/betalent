import { entrypoint, Sentry } from '@clickmax/sentry-web'

import '@/shared/global.css'
import '@/shared/model/i18n/i18n'
import '@/shared/tailwind.css'

import NiceModal from '@ebay/nice-modal-react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import {
  createRoutesFromChildren,
  matchRoutes,
  useLocation,
  useNavigationType,
} from 'react-router-dom'
import { BlockTemplateProvider } from '@/entities/block-templates/model/provider'
import { PageProvider } from '@/entities/page/model/provider'
import { UserProvider } from '@/entities/user/model/provider'
import { App } from './app'

entrypoint(
  import.meta.env.VITE_CLICKMAX_SENTRY_DSN,
  import.meta.env.VITE_CLICKMAX_ENV,
  import.meta.env.VITE_BUILD_ID,
  import.meta.env.VITE_CLICKMAX_TRACES_PROXY_URL,
  [
    Sentry.reactRouterV6BrowserTracingIntegration({
      useEffect,
      useLocation,
      useNavigationType,
      createRoutesFromChildren,
      matchRoutes,
    }),
  ],
)

const isDevelopment = import.meta.env.VITE_CLICKMAX_ENV !== 'production'

const queryClient = new QueryClient()

export function $Entry() {
  return (
    <QueryClientProvider client={queryClient}>
      <NiceModal.Provider>
        <UserProvider>
          <PageProvider>
            <BlockTemplateProvider>
              <App />
            </BlockTemplateProvider>
          </PageProvider>
        </UserProvider>
      </NiceModal.Provider>
    </QueryClientProvider>
  )
}

let hasContainer = false

document.addEventListener('DOMContentLoaded', () => {
  if (hasContainer) return

  ReactDOM.createRoot(document.getElementById('root')!).render(
    isDevelopment ? (
      <$Entry />
    ) : (
      <React.StrictMode>
        <$Entry />
      </React.StrictMode>
    ),
  )

  hasContainer = true
})
