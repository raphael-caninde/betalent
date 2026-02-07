import type { TriggerManual, TriggerStep } from '@clickmax/flows-sdk'
import { useTranslation } from 'react-i18next'
import {
  BroadcastBox,
  BroadcastContent,
  BroadcastDetails,
  BroadcastTitle,
  BroadcastType,
} from '@/entities/workflow/ui/broadcast'
import { useStepContactList } from '@/features/workflow/step-base/model/step-data/use-step-contact-list'

interface ManualBroadcastProps {
  step: OptionalStep<TriggerStep>
}

export function ManualBroadcast({ step }: ManualBroadcastProps) {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'nodes.trigger.broadcast.manual',
  })

  const { data } = useStepContactList()
  const listId = (step.input as TriggerManual | undefined)?.listId

  const list = data.find((l) => l.id === listId)

  return (
    <BroadcastBox>
      <BroadcastContent>
        <BroadcastDetails>
          <BroadcastTitle>{t('title')}</BroadcastTitle>
          <BroadcastType>{list?.name}</BroadcastType>
        </BroadcastDetails>
      </BroadcastContent>
    </BroadcastBox>
  )
}
