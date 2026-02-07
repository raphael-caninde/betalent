import { useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useUserQuery } from '@/services/user/use-user-query'
import useRouterHook from './use-router'

export function useAuthenticate() {
  const navigate = useNavigate()
  const { orgSlug } = useRouterHook()
  const search = useSearch({ strict: false })
  const { isSuccess, isError } = useUserQuery()

  useEffect(() => {
    if (isSuccess) {
      void navigate({ to: search.redirect || `/${orgSlug}/creator/overview` })
    }
    if (isError) {
      void navigate({ to: '/login' })
    }
  }, [isSuccess, navigate, search, orgSlug, isError])
}
