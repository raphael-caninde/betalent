import '@/shared/lib/i18n'
import './tailwind.css'
import 'add-to-calendar-button'
import '@/shared/lib/i18n'

import { entrypoint, Sentry } from '@clickmax/sentry-web'
import { QueryClientProvider } from '@tanstack/react-query'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { Provider } from 'jotai/react'
import { useHydrateAtoms } from 'jotai/react/utils'
import { queryClientAtom } from 'jotai-tanstack-query'
import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import '@/store/modals/register-modals'

import NiceModal from '@ebay/nice-modal-react'
import { queryClient } from '@/shared/lib/query-client'
import { routeTree } from './route-tree.gen'

const router = createRouter({
  routeTree,
  context: { queryClient },
})

entrypoint(
  import.meta.env.VITE_CLICKMAX_SENTRY_DSN,
  import.meta.env.VITE_CLICKMAX_ENV,
  import.meta.env.VITE_BUILD_ID,
  import.meta.env.VITE_CLICKMAX_TRACES_PROXY_URL,
  [Sentry.tanstackRouterBrowserTracingIntegration(router)],
)

const $HydrateAtoms = ({ children }: ChildrenOnly) => {
  useHydrateAtoms([[queryClientAtom, queryClient]])
  return children
}

function $Entry() {
  return (
    <QueryClientProvider client={queryClient}>
      <Provider>
        <$HydrateAtoms>
          <NiceModal.Provider>
            <RouterProvider router={router} />
          </NiceModal.Provider>
        </$HydrateAtoms>
      </Provider>
    </QueryClientProvider>
  )
}

const rootElement = document.getElementById('app')!

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <$Entry />
    </StrictMode>,
  )
}
