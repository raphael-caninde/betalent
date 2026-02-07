import { createFileRoute } from '@tanstack/react-router'
import type { AxiosError } from 'axios'
import { useEffect } from 'react'
import { useUserQuery } from '@/services/user/use-user-query'
import type { ErrorResponse } from '@/shared/api/http-client'
import { initializePendo } from '@/shared/lib/pendo'
import { ErrorFullScreen } from '@/shared/ui/error-full-screen'

export const Route = createFileRoute('/_auth/$org/welcome/')({
  component: Welcome,
  errorComponent: ({ error }) =>
    ErrorFullScreen({
      code: (error as AxiosError<ErrorResponse>)?.response?.data.code,
    }),
  notFoundComponent: () => ErrorFullScreen({ code: 'common.errors.NOT_FOUND' }),
})

function Welcome() {
  const { data: user } = useUserQuery()

  useEffect(() => {
    if (user) {
      initializePendo(user)
    }
  }, [user])

  return (
    <div>
      <div>Welcome</div>
    </div>
  )
}
