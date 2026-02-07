import { useRouterState } from '@tanstack/react-router'

export const useRouter = () => {
  const router = useRouterState()
  const _pathname = router.location.pathname

  const isProducts = /\/products/.test(_pathname)
  const isProjects = /\/projects/.test(_pathname)
  const isClients = /\/clients/.test(_pathname)
  const isAccess = /\/access/.test(_pathname)

  return {
    pathname: _pathname,
    isProducts,
    isProjects,
    isClients,
    isAccess,
  }
}
