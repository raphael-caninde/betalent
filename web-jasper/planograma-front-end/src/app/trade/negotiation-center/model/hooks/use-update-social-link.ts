import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { SocialLinkService } from '../../infra/social-link-service'
import type { SocialLinkUpdate } from '../models/social-links'

export function useUpdateSocialLink() {
  const queryClient = useQueryClient()
  const { success, error } = useWebjasperToast()

  const updateSocialLinkMutation = useMutation({
    mutationFn: ({ id, socialLinkData }: { id: number; socialLinkData: SocialLinkUpdate }) =>
      SocialLinkService.update(id, socialLinkData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['socialLink'] })
      success('Link atualizado!', 'O link foi atualizada com sucesso.')
    },
    onError: (err) => {
      error('Erro ao atualizar o link', err.message)
    }
  })

  return { mutate: updateSocialLinkMutation.mutate }
}
