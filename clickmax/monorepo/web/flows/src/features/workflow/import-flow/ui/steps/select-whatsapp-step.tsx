import type { GetAllocatedWhatsAppInstances2xxItem } from '@clickmax/hermes-sdk'
import { useState } from 'react'
import { useGetWhatsappAllocationsQuery } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instance-allocations-query'
import { useGetWhatsappInstancesQuery } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instances-query'
import { SelectWhatsapp } from '@/entities/whatsapp-instances/ui/select-whatsapp'
import {
  openAddWhatsappNewNumberModal,
  openErrorWhatsappNewNumberModal,
} from '@/features/workflow/drawers/lib/open-workflow-drawers'
import type { ImportStepProps } from '@/features/workflow/import-flow/model/import-steps-helpers'
import { useImportFlowStepData } from '@/features/workflow/import-flow/model/use-import-flow-step-data'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { AppLink } from '@/shared/ui/app-link'
import { MessageSenderCard } from '@/shared/ui/message-sender-card'
import { appToast } from '@/shared/ui/toast'

export function SelectWhatsappStep(props: ImportStepProps<'whatsapp'>) {
  const {
    summaryData,
    importStep,
    setData,
    updateWorkflow,
    workflowActions: { updateSendMessageStep, updateSequenceSender, updateTriggerStep },
  } = useImportFlowStepData(props)

  const { t } = useLocalTranslation('workflowFeatures.importFlow.whatsapp')
  const { t: tSetupChannel } = useLocalTranslation('workflowFeatures.setupChannel.whatsapp')
  const [isEditing, setIsEditing] = useState(false)
  const [selectedId, setSelectedId] = useState<string>('')

  const { data: whatsappInstances } = useGetWhatsappInstancesQuery()
  const { data: allocations } = useGetWhatsappAllocationsQuery()

  function handleSelect(sender: GetAllocatedWhatsAppInstances2xxItem) {
    setData({ whatsappId: sender.id, whatsappNumber: sender.phoneNumber })
    updateWorkflow((step) => {
      const { id, type } = step

      switch (type) {
        case 'sequence':
          return updateSequenceSender(id, sender.id)
        case 'send_message':
          return updateSendMessageStep(id, {
            input: { whatsappInstanceAllocationId: sender.id },
          })
        case 'trigger':
          return updateTriggerStep(id, {
            triggerEventMatch: { instanceAllocationId: sender.id },
          })
      }
    })
  }

  function registerNewNumber() {
    if (!whatsappInstances?.length) {
      void openErrorWhatsappNewNumberModal()
      return
    }

    if (whatsappInstances.length !== allocations?.length)
      return void openAddWhatsappNewNumberModal({
        initialAllocations: allocations ?? [],
      })

    appToast.warning({
      title: tSetupChannel('titleMaxInstances'),
      description: tSetupChannel('descriptionMaxInstances'),
    })
  }

  function handleSelectValueChange(value: 'new' | GetAllocatedWhatsAppInstances2xxItem) {
    if (value === 'new') {
      registerNewNumber()
      setSelectedId('')
      return
    }

    setIsEditing(false)
    handleSelect(value)
    setSelectedId(value.id)
  }

  return (
    <div className="flex h-full w-full flex-col space-y-8">
      <p className="font-semibold text-[18px] text-gray-900 tracking-tight">{t('title')}</p>

      <div className="flex h-full flex-col items-start gap-4">
        {isEditing || !importStep.data.whatsappId ? (
          <SelectWhatsapp value={selectedId} onValueChange={handleSelectValueChange} />
        ) : (
          <MessageSenderCard onEdit={() => setIsEditing(true)} type="whatsapp">
            {importStep.data.whatsappNumber}
          </MessageSenderCard>
        )}

        <p className="font-medium text-gray-600 text-xs">
          {t('description')}{' '}
          <AppLink href={summaryData.path} className="font-semibold text-sky-500">
            {t('link')}
          </AppLink>
        </p>
      </div>
    </div>
  )
}
