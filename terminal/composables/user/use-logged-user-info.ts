import { authClient } from '~/lib/auth'
import { useUserApi } from '~/composables/api/use-user-api'
import type { User } from '~/types/user'

export function useLoggedUserInfo() {
  const session = authClient.useSession()
  const userId = computed(() => session.value.data?.user?.id || '')

  const { getUserById } = useUserApi()

  const { data: userInfoResponse, pending: isLoadingUser, error: userError } = getUserById(userId)

  const user = computed<User | null>(() => {
    return userInfoResponse.value?.user ?? null
  })

  const role = computed<string>(() => {
    return userInfoResponse.value?.role?.name ?? ''
  })

  return { user, role, isLoadingUser, userError, userId }
}
