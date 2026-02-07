import type { DelayStep } from '@clickmax/flows-sdk'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { MessageContainer } from '@/entities/workflow/ui/message'
import type { SequenceMessageProps } from '@/features/workflow/setup-message/ui/message'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { truncate } from '@/shared/lib/math-helpers'
import { convertTime } from '@/shared/lib/time-helpers'
import { AlarmClock } from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'
import * as Popover from '@/shared/ui/popover'
import { SheetLabel } from '@/shared/ui/sheet'

const DelayMessage = ({ step }: SequenceMessageProps<DelayStep>) => {
  const { updateDelayStep } = useWorkflowStep()

  const stepId = step.id

  const currentWhen = Number(step?.input?.when ?? 0)
  const whenInSeconds = convertTime(currentWhen, 'hours', 'seconds')
  const durationInSeconds = truncate(whenInSeconds, 2)

  const handleChangeDelayTime = (duration: number) => {
    const when = convertTime(duration, 'seconds', 'hours')

    updateDelayStep(stepId, { input: { when } })
  }

  const { t } = useLocalTranslation('workflowFeatures.setupMessage.delay')

  return (
    <Popover.Popover>
      <Popover.PopoverTrigger asChild>
        <MessageContainer className="flex justify-center">
          <div className="flex items-center justify-center gap-2 font-manrope font-medium text-[13px] leading-[120%]">
            {t('typing')}
            <AlarmClock width={18} height={18} className="text-black-base" />
            {t('duration', { count: durationInSeconds })}
          </div>
        </MessageContainer>
      </Popover.PopoverTrigger>
      <Popover.PopoverContent
        side="right"
        sideOffset={80}
        className="p-0"
        onClick={(event) => event.stopPropagation()}
      >
        <Popover.PopoverHeader>
          <Popover.PopoverHeaderTitle>{t('popoverTitle')}</Popover.PopoverHeaderTitle>
        </Popover.PopoverHeader>
        <div className="p-5">
          <SheetLabel>{t('durationLabel')}</SheetLabel>
          <div className="flex flex-row items-center gap-4">
            <Input
              type="number"
              min={1}
              value={durationInSeconds}
              onChange={(event) => handleChangeDelayTime(Number(event.target.value))}
            />
            <p className="font-manrope font-medium text-gray-900 text-sm">
              {t('second', { count: durationInSeconds })}
            </p>
          </div>
        </div>
      </Popover.PopoverContent>
    </Popover.Popover>
  )
}

DelayMessage.displayName = 'DelayMessage'

export { DelayMessage }
