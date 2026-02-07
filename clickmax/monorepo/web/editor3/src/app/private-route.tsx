import type { GetProfileResponseSchema } from '@clickmax/temis-sdk'
import { usePageContext } from '@/entities/page/model/context'
import { useUserContext } from '@/entities/user/model/context'
import { getCurrentQueryParams } from '@/shared/lib/location-helpers'
import { initializePendo } from '@/shared/lib/pendo'

interface PrivateRouteProps {
  children: JSX.Element
}

export function PrivateRoute({ children }: PrivateRouteProps) {
  const queryParams = getCurrentQueryParams()

  const { snapshot: userSnapshot } = useUserContext()
  const { snapshot: pageSnapshot } = usePageContext()

  if (!userSnapshot.profile.data || !queryParams.has('pageId') || !pageSnapshot.show.data) {
    return null
  }

  if (userSnapshot.profile.data) {
    initializePendo(userSnapshot.profile.data as GetProfileResponseSchema)
  }

  return children
}
