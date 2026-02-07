import type { TriggerChannelWhatsapp, TriggerStep } from '@clickmax/flows-sdk'
import {
  getTriggerWhatsappStepCustomMessage,
  getWhatsappBaseUrl,
  getWhatsappUrl,
} from '@/entities/workflow/lib/step-helpers/trigger/channel'
import { useStepWhatsappNumberList } from '@/features/workflow/step-base/model/step-data/use-step-whatsapp-number-list'
import { WhatsappLink } from './whatsapp-link'

interface WhatsAppChannelProps {
  step: OptionalStep<TriggerStep>
}

export function WhatsAppChannel({ step }: WhatsAppChannelProps) {
  const _step = step as TriggerChannelWhatsapp
  const { data } = useStepWhatsappNumberList()

  const instance = data.find((i) => i.id === _step.triggerEventMatch.instanceAllocationId)
  const customMessage = getTriggerWhatsappStepCustomMessage(_step)

  const chatLink = customMessage?.startsWith(getWhatsappBaseUrl())
    ? customMessage
    : getWhatsappUrl(instance?.name, customMessage)

  return <WhatsappLink url={chatLink} />
}
