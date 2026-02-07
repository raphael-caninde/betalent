import type { DelayStep } from '@clickmax/flows-sdk'
import { useTranslation } from 'react-i18next'
import { truncate } from '@/shared/lib/math-helpers'
import { convertTime } from '@/shared/lib/time-helpers'
import { AlarmClock } from '@/shared/ui/icons'

export function SequenceDelay({ step }: { step: DelayStep }) {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'nodes.sequence.message.delay',
  })

  const when = Number(step?.input?.when ?? 0)
  const whenInSeconds = convertTime(when, 'hours', 'seconds')
  const duration = truncate(whenInSeconds, 2)

  return (
    <div className="flex items-center justify-between rounded-lg bg-workflow-color-3 p-2">
      <p className="flex items-center gap-2.5">
        <AlarmClock className="size-4 text-[#8B0A06]" />
        <span className="pl-2 font-medium text-[#8B0A06] text-[9px]">{t('content')}</span>
      </p>
      <span className="font-medium text-[#8B0A06] text-[9px]">{duration}s</span>
    </div>
  )
}
