import type { SequenceStep } from '@clickmax/flows-sdk'
import {
  type CollectStepFieldType,
  getFieldTypeOptions,
} from '@/entities/workflow/lib/step-helpers/collect'
import type { SequenceSendMessageStep } from '@/entities/workflow/lib/step-helpers/sequence'
import type { TimeoutMode } from '@/entities/workflow/lib/step-helpers/timeout'
import { useMessageCollect } from '@/features/workflow/setup-message/model/use-message-collect'
import i18n from '@/shared/lib/i18n'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { AlarmClock, Line } from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'
import * as Popover from '@/shared/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { SheetLabel } from '@/shared/ui/sheet'
import { Switch } from '@/shared/ui/switch'
import { CollectStepButton } from './collect-step-button'

const ListFieldTypeOptions = getFieldTypeOptions()

interface MessageCollectPopupProps {
  step: SequenceSendMessageStep
  sequenceStep: OptionalStep<SequenceStep>
}

const MessageCollectPopup = ({ sequenceStep, step }: MessageCollectPopupProps) => {
  const {
    collectStep,
    timeoutStep,
    timeoutMetadata,
    timeoutChecked,
    handleChangeTimeoutTime,
    handleTimeoutMode,
    handleToggleTimeout,
    handleUpdateCollectType,
    handleUpdateCustomFieldName,
  } = useMessageCollect(sequenceStep.id, step)

  const { t } = useLocalTranslation('workflowFeatures.setupMessage.collect.popup')

  return (
    <>
      <Popover.Popover modal>
        <Popover.PopoverTrigger asChild>
          <button
            type="button"
            className="mt-6 w-full rounded-[50px] border border-primary-800 border-dashed bg-white px-[26px] py-3 text-start font-semibold text-[13px] text-primary-800 hover:bg-gray-100"
          >
            {t('button')}
          </button>
        </Popover.PopoverTrigger>
        <Popover.PopoverContent side="right" sideOffset={69} className="min-w-[354px] p-0">
          <Popover.PopoverHeader>
            <Popover.PopoverHeaderTitle>{t('title')}</Popover.PopoverHeaderTitle>
          </Popover.PopoverHeader>

          <div className="p-5">
            <SheetLabel>{t('label')}</SheetLabel>
            <Select
              onValueChange={(value) => handleUpdateCollectType(value as CollectStepFieldType)}
              defaultValue={collectStep.input?.field}
              value={collectStep.input?.field}
            >
              <SelectTrigger>
                <div className="flex w-full items-center justify-between">
                  <SelectValue placeholder={t('placeholder')} />
                </div>
              </SelectTrigger>

              <SelectContent>
                {ListFieldTypeOptions.map((list) => (
                  <SelectItem key={list.value} value={list.value}>
                    {list.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {collectStep.input?.field === 'custom' && (
              <>
                <SheetLabel className="mt-[33px]">{t('customLabel')}</SheetLabel>
                <Input
                  placeholder={t('customPlaceholder')}
                  value={collectStep.input.customFieldName}
                  onChange={(e) => handleUpdateCustomFieldName(e.target.value)}
                />
              </>
            )}

            <hr className="mt-[46px] h-1 w-full bg-yellow-600" />

            <div className="mt-[22px] flex w-full flex-row justify-between gap-2">
              <p className="font-manrope font-medium text-black-base text-sm leading-[16.8px]">
                {t('noReplyTimeout')}
              </p>
              <Switch checked={timeoutChecked} onCheckedChange={handleToggleTimeout} />
            </div>
            {timeoutStep?.id && timeoutMetadata && (
              <div>
                <div className="mt-2 mb-3 flex gap-2">
                  <div className="w-full">
                    <SheetLabel>{t('timeoutDuration')}</SheetLabel>
                    <Input
                      type="number"
                      placeholder={t('timeoutDuration')}
                      onChange={(e) => {
                        handleChangeTimeoutTime(Number(e.target.value))
                      }}
                      min={0}
                      defaultValue={timeoutMetadata.time}
                    />
                  </div>
                  <div className="w-full">
                    <SheetLabel>{t('timeoutDurationType')}</SheetLabel>
                    <Select
                      defaultValue={timeoutMetadata.timeMode}
                      onValueChange={(value) => handleTimeoutMode(value as TimeoutMode)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="minutes">
                          {i18n.t('common.timeUnit.long.minutes_other')}
                        </SelectItem>
                        <SelectItem value="hours">
                          {i18n.t('common.timeUnit.long.hours_other')}
                        </SelectItem>
                        <SelectItem value="days">
                          {i18n.t('common.timeUnit.long.days_other')}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <CollectStepButton step={timeoutStep} sequenceStep={sequenceStep} />
              </div>
            )}

            <hr className="mt-[36px] h-1 w-full bg-red-600" />
            <div>
              <p className="mt-6 mb-3 font-manrope font-medium text-black-base text-sm leading-[16.8px]">
                {t('invalidReply')}
              </p>
            </div>
            <CollectStepButton step={collectStep} sequenceStep={sequenceStep} />
          </div>
        </Popover.PopoverContent>
      </Popover.Popover>

      <div className="mt-[38px] flex items-center justify-between">
        <Line className="min-w-[73px] text-gray-600" />
        <div className="flex w-full items-center justify-center gap-[4px]">
          <AlarmClock width={18} />
          <p className="font-manrope font-semibold text-[13px] text-gray-600 leading-[15.6px]">
            {t('waitingReply')}
          </p>
        </div>
        <Line className="min-w-[73px] text-gray-600" />
      </div>
    </>
  )
}

MessageCollectPopup.displayName = 'MessageCollectPopup'

export { MessageCollectPopup }
