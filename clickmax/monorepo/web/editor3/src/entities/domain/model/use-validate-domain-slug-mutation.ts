import { useMutation } from '@tanstack/react-query'
import { domainRepository } from '../api/domain-repository'

export function useValidateDomainSlugMutation() {
  return useMutation({
    mutationFn: domainRepository.validateSlug,
  })
}
