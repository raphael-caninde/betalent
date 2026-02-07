import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Link, Outlet } from '@tanstack/react-router'
import React, { Suspense } from 'react'
import { ClickMaxLogo } from '@/shared/ui/icons'

const TanStackRouterDevtools =
  process.env.NODE_ENV === 'production'
    ? () => null
    : React.lazy(() =>
        import('@tanstack/router-devtools').then((res) => ({
          default: res.TanStackRouterDevtools,
        })),
      )

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
}>()({
  component: RootPage,
  notFoundComponent: NotFoundPage,
})

function RootPage() {
  return (
    <>
      <Outlet />
      <Suspense>
        <TanStackRouterDevtools position="bottom-right" />
      </Suspense>
    </>
  )
}

function NotFoundPage() {
  const year = new Date().getFullYear()

  return (
    <main className="m-auto flex w-full max-w-[680px] flex-wrap justify-center pt-8">
      <ClickMaxLogo width={267} height={50} />

      <div className="relative mt-[182px] flex h-[380px] w-[680px] items-center justify-center rounded-lg bg-gradient-to-b from-violet-500 to-indigo-600">
        <p className="absolute text-center font-bold text-[100px] text-white">404</p>
      </div>

      <p className="mt-5 mb-10 w-full text-center">Essa página não foi encontrada.</p>
      <Link to="/" className="btn btn-outlined mb-[187px]">
        Acessar o Clickmax
      </Link>
      <p className="mb-6 w-full text-center">Copyright © {year} - Todos os direitos reservados</p>
    </main>
  )
}
