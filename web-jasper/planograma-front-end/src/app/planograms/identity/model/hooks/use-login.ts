import { useMutation } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'

import { IdentityService } from '../../infra/identity-service'

export function useLogin() {
  const router = useRouter()
  return useMutation({
    mutationFn: IdentityService.login,
    onSuccess() {
      router.push('/')
    }
  })
}
