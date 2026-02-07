import type { TriggerStep, TriggerStepEvent } from '@clickmax/flows-sdk'
import { ManualBroadcast } from './steps/broadcast/manual-broadcast'
import { ScheduledBroadcast } from './steps/broadcast/scheduled-broadcast'
import { TelegramChannel } from './steps/channel/telegram-channel'
import { WhatsAppChannel } from './steps/channel/whatsapp-channel'
import { Events } from './steps/event/events'

interface TriggerNodeDataProps {
  step: OptionalStep<TriggerStep>
}

const stepsComponents: Record<
  TriggerStep['input']['type'],
  ({ step }: { step: OptionalStep<TriggerStep> }) => React.JSX.Element
> = {
  telegram: ({ step }) => <TelegramChannel step={step} />,
  whatsapp: ({ step }) => <WhatsAppChannel step={step} />,
  // instagram: () => <></>,
  // immediate: ({ step }) => <ImmediateBroadcast step={step} />,
  manual: ({ step }) => <ManualBroadcast step={step} />,
  scheduled: ({ step }) => <ScheduledBroadcast step={step} />,
  event: ({ step }) => <Events step={step as TriggerStepEvent} />,
}

export function TriggerNodeStep({ step }: TriggerNodeDataProps) {
  if (!step.input?.type) return null
  const Component = stepsComponents[step.input.type]
  return <Component step={step} />
}
