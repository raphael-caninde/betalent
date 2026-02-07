import { Button } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { useGetWhatsappAllocationsQuery } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instance-allocations-query'
import { getWhatsappInstanceById } from '@/entities/whatsapp-instances/model/whatsapp-instance-helpers'
import { getWhatsappUrl } from '@/entities/workflow/lib/step-helpers/trigger/channel'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { openConnectWhatsappInstancesDrawer } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { NextStepButton } from '@/features/workflow/next-step-button/ui'
import { copyToClipboard } from '@/shared/lib/copy-to-clipboard'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/ui/accordion'
import { ChevronLeft, Copy, Edit, RefreshIcon } from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { Switch } from '@/shared/ui/switch'
import { appToast } from '@/shared/ui/toast'

export interface GetWhatsappInstanceLinkDrawerProps extends BaseStepDrawer {
  instanceId: string
}

export const GetWhatsappInstanceLinkDrawer = NiceModal.create(
  ({ stepId, instanceId }: GetWhatsappInstanceLinkDrawerProps) => {
    const [isCustomMessageActive, setIsCustomMessageActive] = useState(false)
    const { visible, closeAllDialogs, close } = useSheet()
    const { data: whatsappInstances } = useGetWhatsappAllocationsQuery()
    const instance = getWhatsappInstanceById(instanceId, whatsappInstances)
    const { updateTriggerStep, getStepById } = useWorkflowStep()
    const [customMessage, setCustomMessage] = useState<string>('')

    const step = getStepById(stepId)

    const chatLink = getWhatsappUrl(instance?.phoneNumber, customMessage)

    useEffect(() => {
      if (!instance) return

      updateTriggerStep(stepId, {
        input: { type: 'whatsapp' },
        triggerEvent: 'hermes.whatsapp.chat.start.v1',
        triggerEventMatch: { instanceAllocationId: instance.id },
      })
    }, [instance])

    function updateCustomMessage(message: string) {
      updateTriggerStep(stepId, { meta: { data: message } })
    }

    const updateChatLink = () => {
      updateCustomMessage(customMessage)
      setIsCustomMessageActive(false)
      appToast.success({
        title: 'Nova URL salva com sucesso!',
      })
    }

    function handleEditWhatsappInstance() {
      void openConnectWhatsappInstancesDrawer({
        stepId,
        currentInstanceId: instance?.id,
      })
      close()
    }

    const { t } = useLocalTranslation('workflowFeatures.setupTrigger.channel.whatsapp.linkDrawer')

    return (
      <Sheet open={visible} onOpenChange={closeAllDialogs}>
        <SheetContent>
          <SheetHeader>
            <button
              type="button"
              onClick={close}
              className="-ml-1 flex items-center gap-2 font-manrope font-semibold text-[9px] text-gray-500 leading-[120%]"
            >
              <ChevronLeft className="text-gray-500" /> {t('goBack')}
            </button>
            <SheetTitle className="mb-12 flex justify-between">
              {t('title')} <Edit />
            </SheetTitle>
          </SheetHeader>
          <div className="flex flex-col gap-8">
            <h1 className="font-bold text-black-base text-lg">{t('subtitle1')}</h1>
            <p className="mb-6 w-full max-w-96 font-semibold text-gray-900 text-sm">
              {t('subtitle2')}
            </p>
            {isCustomMessageActive ? (
              <div className="flex h-24 w-full flex-col items-center justify-center gap-4 rounded-lg bg-gray-base px-4 font-medium text-[13px] text-gray-900 tracking-tighter">
                <RefreshIcon />
                {t('updateUrl')}
              </div>
            ) : (
              <button
                type="button"
                className="flex w-full items-center justify-between rounded-lg bg-gray-base px-4 py-9 font-medium text-[13px] text-gray-900 tracking-tighter"
                onClick={() => {
                  copyToClipboard(chatLink)
                }}
              >
                {chatLink}
                <Copy className="[&_path]:stroke-gray-900" />
              </button>
            )}

            <button
              type="button"
              className="max-w-max font-semibold text-[13px] text-primary-800"
              onClick={handleEditWhatsappInstance}
            >
              {t('editWhatsappNumber')}
            </button>

            <div className="mt-[42px] space-y-6 border-gray-300 border-t py-6">
              <div className="flex justify-between">
                <p className="w-full max-w-[340px] font-semibold text-gray-900 text-sm">
                  {t('enableCustomMessage')}
                </p>
                <Switch
                  title={t('enableCustomMessagSwitch')}
                  checked={isCustomMessageActive}
                  onCheckedChange={(c) => {
                    setIsCustomMessageActive(c)
                    updateCustomMessage('')
                  }}
                />
              </div>

              {isCustomMessageActive && (
                <>
                  <Input
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    placeholder={t('customMessagePlaceholder')}
                  />
                  <Button onClick={updateChatLink} className="max-w-[261px]">
                    {t('updateUrl')}
                  </Button>
                </>
              )}
              <Accordion className="mx-auto max-w-lg">
                <AccordionItem value="item-1">
                  <AccordionTrigger>{t('previewSummary')}</AccordionTrigger>
                  <AccordionContent>
                    <span className="mb-4 font-medium text-gray-600 text-xs">
                      {t('previewDetails')}
                    </span>
                    <img
                      src="/whatsapp-input-example.png"
                      alt={t('previewAlt')}
                      className="w-full"
                    />
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
          <NextStepButton stepId={step?.id || ''} />
        </SheetContent>
      </Sheet>
    )
  },
)
