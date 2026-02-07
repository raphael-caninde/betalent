import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useGetWhatsappAllocationsQuery } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instance-allocations-query'
import { useGetWorkflowQuery } from '@/entities/workflow/model/hooks/use-get-workflow-query'
import { openAddWhatsappNewNumberModal } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { ActionButton } from '@/features/workflow/validation/ui/action-button'

const phoneExp = /^(\d{2})(\d{2})(\d+)$/
export function ConnectWhatsappAction() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { data } = useGetWhatsappAllocationsQuery()
  const { data: flow } = useGetWorkflowQuery()

  return (
    <ActionButton
      onClick={() => {
        void openAddWhatsappNewNumberModal({
          initialAllocations: data ?? [],
          lostChat: flow?.modeMeta?.lostChat?.replace(phoneExp, '+$1 ($2) $3'),
          onConnected: () => {
            void queryClient.invalidateQueries({ queryKey: ['get-workflow'] })
          },
        })
      }}
    >
      {t('common.actions.connect')}
    </ActionButton>
  )
}
