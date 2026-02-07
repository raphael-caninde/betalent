import type { TriggerStepEvent } from '@clickmax/flows-sdk'
import NiceModal from '@ebay/nice-modal-react'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { NextStepButton } from '@/features/workflow/next-step-button/ui'
import type { PossibleEvents } from '@/features/workflow/setup-trigger/model/events'
import { getEvents } from '@/features/workflow/setup-trigger/model/events'
import { getContentDetails } from '@/features/workflow/setup-trigger/ui/event/events'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'
import { Sheet, SheetBackButton, SheetContent, SheetLabel, SheetTitle } from '@/shared/ui/sheet'

export const SelectTriggerEventDrawer = NiceModal.create(({ stepId }: BaseStepDrawer) => {
  const { t } = useLocalTranslation('workflowFeatures.setupTrigger.event.selectEvent')
  const { visible, close, closeAllDialogs } = useSheet()

  const { updateTriggerStep, getStepById } = useWorkflowStep()
  const step = getStepById<TriggerStepEvent>(stepId)

  const events = getEvents()

  const Details = step?.triggerEvent && getContentDetails(step)

  return (
    <Sheet open={visible} onOpenChange={closeAllDialogs}>
      <SheetContent>
        <SheetBackButton onClick={close} />
        <SheetTitle>{t('title')}</SheetTitle>
        <div className="mt-12">
          <SheetLabel>{t('label')}</SheetLabel>
          <Select
            value={step?.triggerEvent}
            onValueChange={(value) =>
              updateTriggerStep(stepId, {
                input: { type: 'event' },
                triggerEvent: value as PossibleEvents,
              })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder={t('placeholder')} />
              <SelectContent>
                {events.map(({ category, items }) => (
                  <SelectGroup key={category}>
                    <SelectLabel>{category}</SelectLabel>
                    {items.map(({ label, value }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </SelectTrigger>
          </Select>
          {Details && (
            <div className="mt-12 border-gray-300 border-t pt-8">
              <SheetTitle className="mb-8 font-semibold text-[18px] text-black-base">
                {t('detailsTitle')}
              </SheetTitle>

              {Details}
            </div>
          )}
        </div>

        <NextStepButton stepId={step?.id || ''} />
      </SheetContent>
    </Sheet>
  )
})
