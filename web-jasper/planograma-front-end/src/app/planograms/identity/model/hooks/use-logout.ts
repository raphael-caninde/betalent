import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'

import { IdentityService } from '../../infra/identity-service'

export function useLogout() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: IdentityService.logout,
    onSuccess() {
      localStorage.removeItem('token')
      localStorage.removeItem('tenantId')
      localStorage.removeItem('isWebjasper')
      queryClient.invalidateQueries({ queryKey: ['me'] })
      router.push('/login')
      window.location.reload()
    }
  })
}
