import { useMutation } from '@tanstack/react-query'
import { domainRepository } from '../api/domain-repository.js'

export function useValidateDomainSlugMutation() {
  return useMutation({
    mutationFn: domainRepository.validateSlug,
  })
}
