import { useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useGetUserQuery } from '@/entities/user/model/use-get-profile-query'

export function useAuthenticate() {
  const navigate = useNavigate()
  const search = useSearch({ strict: false })
  const { isSuccess } = useGetUserQuery()
  useEffect(() => {
    if (isSuccess) {
      void navigate({ to: search.redirect || '/dashboard' })
    }
  }, [isSuccess, navigate, search])
}
