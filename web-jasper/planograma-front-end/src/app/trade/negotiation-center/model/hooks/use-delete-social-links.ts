import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { SocialLinkService } from '../../infra/social-link-service'

export function useDeleteSocialLink() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => SocialLinkService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['socialLink'] })
      success('Oportunidade excluída!', `A oportunidade foi excluída.`)
    },
    onError: (err) => {
      error('Erro ao excluir um link', err.message)
    }
  })
}
