import type { CollectStep } from '@clickmax/flows-sdk'
import { Trans, useTranslation } from 'react-i18next'
import { Handle, Position } from 'reactflow'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { getTimeUnitLongDisplay } from '@/shared/lib/time-helpers'
import { MessageDotsCircle } from '@/shared/ui/icons'

interface SequenceCollectProps {
  step: CollectStep
  sequenceStepId: string
}

export function SequenceCollect({ step, sequenceStepId }: SequenceCollectProps) {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'nodes.sequence.message.collect',
  })
  const { getTimeoutStepInSequenceStep } = useWorkflowStep()
  const timeoutStep = getTimeoutStepInSequenceStep(sequenceStepId, step.id)

  const metadata = getStepMetadata(timeoutStep)

  return (
    <div className="flex flex-col gap-[14px]">
      <div className="flex items-center justify-between rounded-lg bg-primary-100 p-2">
        <p className="flex items-center gap-2.5">
          <MessageDotsCircle className="size-4 text-primary-800" />
          <span className="pl-2 font-medium text-[9px] text-primary-900">
            {t('waitingForAnswer')}
          </span>
        </p>
      </div>

      {timeoutStep && metadata && (
        <div className="flex flex-row items-center justify-end gap-[9px]">
          <p className="text-right font-manrope font-medium text-[9px] text-gray-900">
            <Trans
              t={t}
              i18nKey="timeout_Trans"
              values={{
                value: `${metadata.time} ${getTimeUnitLongDisplay(metadata.timeMode, metadata.time)}`,
              }}
            />
          </p>
          <Handle
            id={timeoutStep.id}
            type="source"
            position={Position.Right}
            className="!relative !-right-[5px] !top-0 !size-2.5 !translate-x-0 !translate-y-0 !bg-yellow-700 hover:bg-primary-400"
          />
        </div>
      )}

      <div className="flex flex-row items-center justify-end gap-[9px]">
        <p className="text-right font-manrope font-medium text-[9px] text-gray-900">
          {t('invalidAnswer')}
        </p>
        <Handle
          id={step.id}
          type="source"
          position={Position.Right}
          className="!relative !-right-[5px] !top-0 !size-2.5 !translate-x-0 !translate-y-0 !bg-red-700 hover:bg-primary-400"
        />
      </div>
    </div>
  )
}
