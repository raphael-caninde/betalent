import { useQuery } from '@tanstack/react-query'
import { getFunnelQueryOptions } from './get-funnel-query-options.js'

export function useFunnelQuery() {
  return useQuery(getFunnelQueryOptions())
}
