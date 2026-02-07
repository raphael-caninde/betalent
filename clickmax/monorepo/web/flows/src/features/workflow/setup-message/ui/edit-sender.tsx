import type { SequenceStep } from '@clickmax/flows-sdk'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import { useFlowDefaultData } from '@/entities/workflow/model/meta-workflow'
import {
  openConnectTelegramBotDrawer,
  openConnectWhatsappInstancesDrawer,
} from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'

interface EditSenderProps {
  step: OptionalStep<SequenceStep> | undefined
  onEditSender(botId: string): void
}

export function EditSender({ step, onEditSender }: EditSenderProps) {
  const stepId = step?.id ?? ''
  const metadata = getStepMetadata(step)
  const inputType = metadata?.type ?? 'telegram'
  const isTelegram = inputType === 'telegram'
  const { data: senderData } = useFlowDefaultData(
    isTelegram ? 'telegramBotId' : 'whatsappInstanceId',
  )

  function handleEditSender() {
    if (!stepId) return

    function onResolveFunc(value: unknown) {
      if (typeof value !== 'string') return

      onEditSender(value)
    }

    if (isTelegram)
      void openConnectTelegramBotDrawer({
        stepId,
        onResolveFunc,
        currentBotId: metadata?.botId,
      })
    else
      void openConnectWhatsappInstancesDrawer({
        stepId,
        onResolveFunc,
        currentInstanceId: metadata?.botId,
      })
  }

  const { t } = useLocalTranslation('workflowFeatures.setupMessage.editSender')

  if (senderData.attributes.locked || !inputType) return null

  return (
    <button
      className="mt-8 max-w-max font-semibold text-[13px] text-primary-800"
      onClick={handleEditSender}
      type="button"
    >
      {t(inputType)}
    </button>
  )
}
