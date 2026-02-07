import { useMutation } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { IdentityService } from '../../infra/identity-service'

export function useForgotPassword() {
  const router = useRouter()
  const { success } = useWebjasperToast()
  return useMutation({
    mutationFn: IdentityService.forgotPassword,
    onSuccess(data) {
      success(data)
      router.push('/login')
    }
  })
}
