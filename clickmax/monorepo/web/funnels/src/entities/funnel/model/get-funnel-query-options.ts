import type { UndefinedInitialDataOptions } from '@tanstack/react-query'
import { baseQueryOptions } from '@/shared/api/query-client'
import { getFunnelQueryParams } from '@/shared/lib/query-params'
import { funnelRepository } from '../api/funnel-repository.js'

export const getFunnelQueryOptions = () => {
  const options = getFunnelQueryParams()
  return {
    queryKey: ['funnel', options],
    queryFn: () => funnelRepository.show(options),
    ...baseQueryOptions,
  } satisfies UndefinedInitialDataOptions
}
