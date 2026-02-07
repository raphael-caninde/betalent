import type { TriggerStepBroadcast } from '@clickmax/flows-sdk'
import NiceModal from '@ebay/nice-modal-react'
import dayjs from 'dayjs'
import { SelectContact } from '@/entities/lead/ui/select-contact'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { getDate, getTime, updateDate, updateTime } from '@/shared/lib/date-helpers'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Input } from '@/shared/ui/input'
import { RadioGroup, RadioGroupItem } from '@/shared/ui/radio'
import { Sheet, SheetBackButton, SheetContent, SheetLabel, SheetTitle } from '@/shared/ui/sheet'

export const SelectTriggerListDrawer = NiceModal.create(({ stepId }: BaseStepDrawer) => {
  const { close, visible, closeAllDialogs } = useSheet()
  const { getStepById, updateTriggerStep } = useWorkflowStep()
  const step = getStepById<TriggerStepBroadcast>(stepId)
  const currentDate = step?.input && 'date' in step.input ? step.input.date : undefined

  function handleChangeList(listId: string) {
    if (!step?.input?.type) updateTriggerStep(stepId, { input: { type: 'manual' } })

    updateTriggerStep(stepId, { input: { listId } })
  }

  const { t } = useLocalTranslation('workflowFeatures.setupTrigger.broadcast')

  return (
    <Sheet open={visible} onOpenChange={closeAllDialogs}>
      <SheetContent>
        <SheetBackButton onClick={close} />
        <SheetTitle>{t('title')}</SheetTitle>

        <div className="mt-12">
          <SheetLabel>{t('listLabel')}</SheetLabel>
          <SelectContact value={step?.input?.listId} onValueChange={handleChangeList} />
        </div>

        <div className="mt-12 border-t border-t-gray-300 pt-8">
          <p className="mb-2 font-semibold text-[18px] text-black-base">{t('subtitle')}</p>
          <RadioGroup
            value={step?.input?.type}
            onValueChange={(value) => {
              updateTriggerStep(stepId, {
                input: { type: value as 'manual' | 'scheduled' },
              })
            }}
          >
            <div className="flex gap-4 border-gray-300 border-b py-6">
              <RadioGroupItem value="manual" id="manual" />
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-[#000] text-sm" htmlFor="manual">
                  {t('manualLabel')}
                </label>
                <span className="font-medium text-gray-700 text-xs">{t('manualDescription')}</span>
              </div>
            </div>
            <div className="border-gray-300 border-b py-6">
              <div className="flex gap-4">
                <RadioGroupItem value="scheduled" id="scheduled" />
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-[#000] text-sm" htmlFor="scheduled">
                    {t('scheduledLabel')}
                  </label>
                  <span className="font-medium text-gray-700 text-xs">
                    {t('scheduledDescription')}
                  </span>
                </div>
              </div>
              {step?.input?.type === 'scheduled' && (
                <div className="mt-8 mb-4 flex gap-4">
                  <div>
                    <SheetLabel>{t('startDate')}</SheetLabel>
                    <Input
                      type="date"
                      value={currentDate ? getDate(currentDate) : undefined}
                      onChange={(event) => {
                        const newDate = dayjs(event.target.value).toISOString()
                        updateTriggerStep(stepId, {
                          input: {
                            date: currentDate
                              ? updateDate(currentDate, event.target.value)
                              : newDate,
                          },
                        })
                      }}
                    />
                  </div>
                  <div>
                    <SheetLabel>{t('startTime')}</SheetLabel>
                    <Input
                      type="time"
                      value={currentDate ? getTime(step.input.date) : undefined}
                      onChange={(event) => {
                        const [hour, minute] = event.target.value.split(':')
                        const newTime = dayjs()
                          .set('hour', Number(hour))
                          .set('minute', Number(minute))

                        updateTriggerStep(stepId, {
                          input: {
                            date: updateTime(
                              currentDate ?? dayjs().toISOString(),
                              newTime.toISOString(),
                            ),
                          },
                        })
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </RadioGroup>
        </div>
      </SheetContent>
    </Sheet>
  )
})
