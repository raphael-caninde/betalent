import { createFileRoute, useNavigate, useParams } from '@tanstack/react-router'
import NotLoggedView from '@/components/organisms/import-automation/not-logged-view'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { Spinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/import/automation/$sharedId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { isLoading, isError, isSuccess } = useUserQuery()
  const navigate = useNavigate()
  const { orgSlug } = useRouterHook()
  const params = useParams({ strict: false })
  const sharedId = params?.sharedId

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-100">
        <Spinner />
      </div>
    )
  }

  if (isError) {
    return <NotLoggedView />
  }

  if (isSuccess) {
    void navigate({
      to: `/${orgSlug}/import/automation/${sharedId}`,
    })
  }

  return null
}
