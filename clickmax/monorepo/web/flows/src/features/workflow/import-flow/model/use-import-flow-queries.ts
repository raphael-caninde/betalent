import { useGetSenderSignaturesQuery } from '@/entities/email/model/use-get-senders-signatures-query'
import { useGetContactListQuery } from '@/entities/lead/model/use-get-contact-list-query'
import { useListProjectsQuery } from '@/entities/project/model/use-list-projects-query'
import { useGetTagListQuery } from '@/entities/tag/model/use-get-tag-query'
import { useGetTelegramBotsQuery } from '@/entities/telegram-bot/model/use-get-telegram-bots-query'
import { useGetWhatsappAllocationsQuery } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instance-allocations-query'
import type { ImportFlowStepType } from '@/entities/workflow/lib/import/import-helpers'

const options = { staleTime: 20 * 1000, refetchOnWindowFocus: true }

export function useImportFlowConfiguredSteps(enabledTypes: ImportFlowStepType[]) {
  const enabled = (type: ImportFlowStepType) => enabledTypes.includes(type)

  const { data: emailData } = useGetSenderSignaturesQuery({
    ...options,
    enabled: enabled('email'),
  })

  const { data: telegramData } = useGetTelegramBotsQuery({
    ...options,
    enabled: enabled('telegram'),
  })

  const { data: whatsappData } = useGetWhatsappAllocationsQuery({
    ...options,
    enabled: enabled('whatsapp'),
  })

  const { data: tagData } = useGetTagListQuery({
    ...options,
    enabled: enabled('tag'),
  })

  const { data: listData } = useGetContactListQuery({
    ...options,
    enabled: enabled('list'),
  })

  const { data: projectData } = useListProjectsQuery({
    ...options,
    enabled: enabled('project'),
  })

  const queriesData = {
    email: !!emailData?.data.length,
    telegram: !!telegramData?.length,
    whatsapp: !!whatsappData?.length,
    tag: !!tagData?.length,
    tagList: !!tagData?.length,
    list: !!listData?.data?.length,
    project: !!projectData?.data?.length,
    name: false,
    pageFunnel: false,
    productOffer: false,
  } satisfies Record<ImportFlowStepType, boolean>

  return queriesData
}
