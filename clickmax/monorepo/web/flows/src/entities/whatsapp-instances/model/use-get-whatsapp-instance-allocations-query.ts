import { hermesRepository } from '@/shared/api/hermes-repository'

import { UseQueryFactory } from '@/shared/lib/query-client'

const [getWhatsappAllocationsQueryOptions, useGetWhatsappAllocationsQuery] = UseQueryFactory({
  queryKey: ['whatsapp-instance-allocations'],
  queryFn: () => hermesRepository.getAllocatedWhatsAppInstances(),
})

export { getWhatsappAllocationsQueryOptions, useGetWhatsappAllocationsQuery }
