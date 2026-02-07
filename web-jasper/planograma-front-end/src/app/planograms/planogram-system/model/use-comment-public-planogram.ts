import { useMutation } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { PlanogramSystemService } from '../infra/planogram-system-service'

export function useCommentPublicPlanogram() {
  const { success: successToast } = useWebjasperToast()

  return useMutation({
    mutationFn: PlanogramSystemService.comment,
    onSuccess: () => {
      successToast('Seu comentário foi enviado com sucesso!.', 'Comentário Enviado!')
    }
  })
}
