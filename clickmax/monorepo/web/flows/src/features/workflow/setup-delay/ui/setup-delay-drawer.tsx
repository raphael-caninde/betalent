import type { DelayStep } from '@clickmax/flows-sdk'
import NiceModal from '@ebay/nice-modal-react'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { convertTime, getTimeUnitLabel } from '@/shared/lib/time-helpers'
import { Input } from '@/shared/ui/input'
import { SelectTimeUnit } from '@/shared/ui/select-time-unit'
import { Sheet, SheetContent, SheetLabel, SheetTitle } from '@/shared/ui/sheet'
import { NextStepButton } from '../../next-step-button/ui'

export const SetupDelayDrawer = NiceModal.create(({ stepId }: BaseStepDrawer) => {
  const { updateDelayStep, getStepById } = useWorkflowStep()
  const { close, visible } = useSheet()
  const step = getStepById<DelayStep>(stepId)
  const metadata = getStepMetadata(step)

  const timeUnit = metadata?.timeUnity ?? 'minutes'
  const currentWhen = Number(step?.input?.when ?? 0)

  function handleChangeDuration(value: string) {
    const duration = convertTime(Number.parseInt(value, 10), timeUnit, 'hours')

    updateDelayStep(stepId, { input: { when: duration } })
  }

  const { t } = useLocalTranslation('workflowFeatures.setupDelay.drawer')

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent>
        <SheetTitle>{t('title')}</SheetTitle>
        <div className="mt-12 flex gap-4">
          <div className="w-full">
            <SheetLabel>{t('label')}</SheetLabel>
            <Input
              defaultValue={convertTime(currentWhen, 'hours', timeUnit)}
              type="number"
              placeholder={getTimeUnitLabel(timeUnit)}
              onChange={(e) => handleChangeDuration(e.target.value)}
              min={0}
            />
          </div>

          <SelectTimeUnit
            defaultValue={timeUnit}
            onValueChange={(value) => {
              const when = convertTime(currentWhen, value, timeUnit)

              updateDelayStep(stepId, {
                input: { when },
                meta: { data: { timeUnity: value } },
              })
            }}
          />
        </div>
        <NextStepButton stepId={step?.id || ''} />
      </SheetContent>
    </Sheet>
  )
})
