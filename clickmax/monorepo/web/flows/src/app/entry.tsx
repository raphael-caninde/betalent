import '@/shared/lib/i18n'
import './tailwind.css'
import './global.css'

import { entrypoint, Sentry } from '@clickmax/sentry-web'
import NiceModal from '@ebay/nice-modal-react'
import { ToastProvider, Viewport } from '@radix-ui/react-toast'
import { QueryClientProvider } from '@tanstack/react-query'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import { useGetUserQuery } from '@/entities/user/model/use-get-profile-query'
import { queryClient } from '@/shared/lib/query-client'
import { routeTree } from './route-tree.gen'
import '@/features/workflow/drawers/lib/register-workflow-drawers'

const router = createRouter({
  routeTree,
  context: { user: undefined!, queryClient },
})

entrypoint(
  import.meta.env.VITE_CLICKMAX_SENTRY_DSN,
  import.meta.env.VITE_CLICKMAX_ENV,
  import.meta.env.VITE_BUILD_ID,
  import.meta.env.VITE_CLICKMAX_TRACES_PROXY_URL,
  [Sentry.tanstackRouterBrowserTracingIntegration(router)],
)

function $Entry() {
  const { data: user } = useGetUserQuery()
  return (
    <ToastProvider>
      <NiceModal.Provider>
        <Toaster />
        <RouterProvider router={router} context={{ user }} />
        <Viewport className="fixed right-0 bottom-0 z-[2147483647] m-0 flex w-[380px] max-w-[100vw] list-none flex-col gap-[10px] p-[var(--viewport-padding)] outline-none [--viewport-padding:_25px]" />
      </NiceModal.Provider>
    </ToastProvider>
  )
}

const rootElement = document.getElementById('app')!

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <$Entry />
      </QueryClientProvider>
    </StrictMode>,
  )
}
