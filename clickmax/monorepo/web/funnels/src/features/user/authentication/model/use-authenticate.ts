import { useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useUserQuery } from '@/entities/user/model/use-user-query'

export function useAuthenticate() {
  const navigate = useNavigate()
  const search = useSearch({ strict: false })
  const { isSuccess } = useUserQuery()
  useEffect(() => {
    if (isSuccess) {
      void navigate({ to: search.redirect || '/' })
    }
  }, [isSuccess, navigate, search])
}
