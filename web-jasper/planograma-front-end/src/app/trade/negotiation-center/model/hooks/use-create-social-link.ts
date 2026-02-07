import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { SocialLinkService } from '../../infra/social-link-service'
import type { SocialLinkCreate } from '../models/social-links'

export function useCreateSocialLink() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (socialLink: SocialLinkCreate) => SocialLinkService.create(socialLink),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['socialLink'] })
      success('Link criado!', 'O link foi criado com sucesso.')
    },
    onError: (err) => {
      error('Erro ao criar link', err.message)
    }
  })
}
