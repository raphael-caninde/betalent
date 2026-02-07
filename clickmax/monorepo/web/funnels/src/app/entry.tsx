import '@/shared/lib/i18n'
import 'dayjs/locale/en'
import 'dayjs/locale/pt'
import './global.css'
import './tailwind.css'

import { entrypoint, Sentry } from '@clickmax/sentry-web'
import NiceModal from '@ebay/nice-modal-react'
import { ToastProvider, Viewport } from '@radix-ui/react-toast'
import { QueryClientProvider } from '@tanstack/react-query'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import { useUserQuery } from '@/entities/user/model/use-user-query'
import { queryClient } from '@/shared/api/query-client'
import { routeTree } from './route-tree.gen.js'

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
  const { data: user } = useUserQuery()
  return (
    <ToastProvider>
      <Toaster />
      <NiceModal.Provider>
        <RouterProvider router={router} context={{ user }} />
      </NiceModal.Provider>

      <Viewport className="fixed right-0 bottom-0 z-[2147483647] m-0 flex w-[380px] max-w-[100vw] list-none flex-col gap-[10px] p-[var(--viewport-padding)] outline-none [--viewport-padding:_25px]" />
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
