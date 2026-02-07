import { hermesRepository } from '@/shared/api/hermes-repository'

import { UseQueryFactory } from '@/shared/lib/query-client'

const [getWhatsappInstancesQueryOptions, useGetWhatsappInstancesQuery] = UseQueryFactory({
  queryKey: ['whatsapp-instances'],
  queryFn: hermesRepository.listPrivateWhatsAppInstance,
})

export { getWhatsappInstancesQueryOptions, useGetWhatsappInstancesQuery }
