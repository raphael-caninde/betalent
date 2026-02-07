import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useGetWhatsappAllocationsQuery } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instance-allocations-query'
import { useGetWhatsappInstancesQuery } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instances-query'
import { SelectWhatsapp } from '@/entities/whatsapp-instances/ui/select-whatsapp'
import { useFlowDefaultData } from '@/entities/workflow/model/meta-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import {
  openAddWhatsappNewNumberModal,
  openErrorWhatsappNewNumberModal,
  openSelectWhatsappTriggerDrawer,
} from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Sheet, SheetBackButton, SheetContent, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'
import type { TriggerChannelInputType } from '../select-trigger-channel-drawer'

export interface ConnectWhatsappInstancesDrawerProps extends BaseStepDrawer {
  resolve?: (value: unknown) => void
  onResolveFunc?: (value: unknown, type: TriggerChannelInputType) => unknown
  currentInstanceId?: string
}

export const ConnectWhatsappInstancesDrawer = NiceModal.create(
  ({
    stepId,
    resolve,
    onResolveFunc,
    currentInstanceId = '',
  }: ConnectWhatsappInstancesDrawerProps) => {
    const { close, visible, closeAllDialogs } = useSheet()
    const [selectedInstanceId, setSelectedInstanceId] = useState(currentInstanceId)
    const { edit } = useFlowDefaultData('whatsappInstanceId')
    const { t } = useLocalTranslation('workflowFeatures.setupChannel.whatsapp')

    const { data: whatsappInstances } = useGetWhatsappInstancesQuery()
    const { data: allocations } = useGetWhatsappAllocationsQuery()

    function nextStep(instanceId: string) {
      void openSelectWhatsappTriggerDrawer({
        instanceId,
        stepId,
      })
    }

    function onConnect(instanceId: string) {
      try {
        if (onResolveFunc) {
          const response = onResolveFunc(instanceId, 'whatsapp')
          edit(instanceId)

          if (resolve) {
            resolve(response)
            closeAllDialogs()
          } else {
            close()
          }
          return
        }
        nextStep(instanceId)
      } catch {
        //
      }
    }

    function registerNewNumber() {
      if (!whatsappInstances?.length) return void openErrorWhatsappNewNumberModal()

      if (whatsappInstances.length !== allocations?.length)
        return void openAddWhatsappNewNumberModal({
          initialAllocations: allocations ?? [],
        })

      appToast.warning({
        title: t('titleMaxInstances'),
        description: t('descriptionMaxInstances'),
      })
    }

    return (
      <Sheet open={visible}>
        <SheetContent className="flex h-full flex-col">
          <SheetBackButton onClick={close} />
          <SheetTitle>Whatsapp</SheetTitle>
          <div className="mt-12 flex flex-col gap-6">
            <SelectWhatsapp
              value={selectedInstanceId}
              onValueChange={(value) => {
                if (value === 'new') return registerNewNumber()

                setSelectedInstanceId(value.id)
                onConnect(value.id)
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
    )
  },
)
