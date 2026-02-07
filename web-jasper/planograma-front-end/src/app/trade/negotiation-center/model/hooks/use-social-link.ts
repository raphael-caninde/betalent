import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { SocialLinkService } from '../../infra/social-link-service'
import type { SocialLinkQueryParams } from '../models/social-links'

export function useGetSocialLink(params?: ComputedRef<SocialLinkQueryParams>) {
  return useQuery({
    queryKey: ['socialLink', params],
    queryFn: () => SocialLinkService.getAll(toValue(params))
  })
}
