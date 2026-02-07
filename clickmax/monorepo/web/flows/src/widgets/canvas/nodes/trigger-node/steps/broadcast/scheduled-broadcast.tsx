import type { TriggerScheduled, TriggerStep } from '@clickmax/flows-sdk'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import {
  BroadcastBox,
  BroadcastContent,
  BroadcastDetails,
  BroadcastSchedule,
  BroadcastTitle,
  BroadcastType,
} from '@/entities/workflow/ui/broadcast'
import { useStepContactList } from '@/features/workflow/step-base/model/step-data/use-step-contact-list'

interface ScheduledBroadcastProps {
  step: OptionalStep<TriggerStep>
}

export function ScheduledBroadcast({ step }: ScheduledBroadcastProps) {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'nodes.trigger.broadcast.scheduled',
  })

  const input = step.input as Partial<TriggerScheduled> | undefined
  const { data } = useStepContactList()

  const listId = input?.listId

  return (
    <BroadcastBox>
      <BroadcastContent>
        <BroadcastDetails>
          <div className="flex items-center gap-2">
            <BroadcastTitle>{t('title')}</BroadcastTitle>
            {input?.date && (
              <BroadcastSchedule>{dayjs(input.date).format('DD/MM/YYYY HH:mm')}</BroadcastSchedule>
            )}
          </div>
          <BroadcastType>{data.find((list) => list.id === listId)?.name}</BroadcastType>
        </BroadcastDetails>
      </BroadcastContent>
    </BroadcastBox>
  )
}
