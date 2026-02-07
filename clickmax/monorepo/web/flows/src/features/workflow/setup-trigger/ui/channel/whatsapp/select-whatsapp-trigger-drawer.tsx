import NiceModal from '@ebay/nice-modal-react'
import { useGetWhatsappAllocationsQuery } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instance-allocations-query'
import { getWhatsappInstanceById } from '@/entities/whatsapp-instances/model/whatsapp-instance-helpers'
import { useFlowDefaultData } from '@/entities/workflow/model/meta-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import {
  openConnectWhatsappInstancesDrawer,
  openGetWhatsappInstanceLinkDrawer,
} from '@/features/workflow/drawers/lib/open-workflow-drawers'
// import { formatPhoneNumber } from '@/shared/lib/format-phone-number'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { MessageDotsCircle, Whatsapp } from '@/shared/ui/icons'
import { Sheet, SheetBackButton, SheetContent, SheetTitle } from '@/shared/ui/sheet'

export interface SelectWhatsappTriggerDrawerProps extends BaseStepDrawer {
  instanceId: string
}

interface CardProps {
  icon: React.ReactNode
  description: string
  onClick: () => void
}

function Card({ icon, description, onClick }: CardProps) {
  return (
    <li
      className="flex max-w-[200px] cursor-pointer flex-col gap-10 rounded-2xl bg-gray-base p-3.5"
      onClick={onClick}
      onKeyDown={onClick}
    >
      {icon}
      <p className="mt-auto font-medium text-black-base text-sm tracking-tighter">{description}</p>
    </li>
  )
}

export const SelectWhatsappTriggerDrawer = NiceModal.create(
  ({ stepId, instanceId }: SelectWhatsappTriggerDrawerProps) => {
    const { data: whatsappInstances } = useGetWhatsappAllocationsQuery()
    const { close, visible, closeAllDialogs, closeDialogById } = useSheet()
    const instance = getWhatsappInstanceById(instanceId, whatsappInstances)

    const { edit } = useFlowDefaultData('whatsappInstanceId')

    function handleEditWhatsappNumber() {
      close()
      void openConnectWhatsappInstancesDrawer({
        stepId,
        currentInstanceId: instance?.id,
      })
    }

    const { t } = useLocalTranslation(
      'workflowFeatures.setupTrigger.channel.whatsapp.selectTriggerDrawer',
    )

    return (
      <Sheet open={visible} onOpenChange={closeAllDialogs}>
        <SheetContent>
          <SheetBackButton onClick={close} />
          <SheetTitle>Whatsapp</SheetTitle>

          <div className="mt-8 flex items-center justify-between rounded-lg border border-gray-100 px-5 py-5">
            <div className="flex items-center gap-4 font-medium text-[13px] text-black-base tracking-tighter">
              <Whatsapp />
              <div className="flex flex-col gap-1">
                <p>Whatsapp</p>
                <p>{instance?.phoneNumber}</p>
              </div>
            </div>
            <button
              type="button"
              className="font-semibold text-[13px] text-primary-800"
              onClick={handleEditWhatsappNumber}
            >
              {t('edit')}
            </button>
          </div>

          <SheetTitle className="my-12">{t('title')}</SheetTitle>

          <ul>
            <Card
              icon={<MessageDotsCircle />}
              description={t('messageSentTrigger')}
              onClick={() => {
                if (instance?.id) edit(instance.id)
                close()
                void closeDialogById('SelectTriggerChannelDrawer')
                void closeDialogById('ConnectWhatsappInstancesDrawer')
                void openGetWhatsappInstanceLinkDrawer({
                  instanceId: instance?.id || '',
                  stepId,
                })
              }}
            />
          </ul>
        </SheetContent>
      </Sheet>
    )
  },
)
