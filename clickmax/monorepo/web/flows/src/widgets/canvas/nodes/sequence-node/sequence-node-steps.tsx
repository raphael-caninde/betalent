import type { CollectStep, DelayStep, Step } from '@clickmax/flows-sdk'
import type React from 'react'
import type {
  SequenceInnerStep,
  SequenceSendMessageStep,
} from '@/entities/workflow/lib/step-helpers/sequence'
import { openSetupSequenceDrawer } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { SequenceCollect } from './sequence-collect'
import { SequenceDelay } from './sequence-delay'
import { SequenceMessage } from './sequence-message'

interface SequenceNodeStepsProps {
  steps: SequenceInnerStep[]
  sequenceStepId: string
  interactive: boolean
}

const stepsComponents: Partial<
  Record<
    Step['type'],
    (props: { step: OptionalStep<Step>; sequenceStepId: string }) => React.JSX.Element
  >
> = {
  send_message: ({ step }) => <SequenceMessage step={step as SequenceSendMessageStep} />,
  delay: ({ step }) => <SequenceDelay step={step as DelayStep} />,
  collect: ({ step, sequenceStepId }) => (
    <SequenceCollect step={step as CollectStep} sequenceStepId={sequenceStepId} />
  ),
}

export function SequenceNodeSteps({ steps, sequenceStepId, interactive }: SequenceNodeStepsProps) {
  return (
    <ol
      className="flex flex-col gap-3 break-words pb-2"
      onClick={() => {
        if (interactive) void openSetupSequenceDrawer({ stepId: sequenceStepId })
      }}
      onKeyDown={() => {
        if (interactive) void openSetupSequenceDrawer({ stepId: sequenceStepId })
      }}
    >
      {steps.map((step) => {
        const Component = stepsComponents[step.type]
        if (!Component) return null
        return (
          <li key={step.id}>
            <Component step={step} sequenceStepId={sequenceStepId} />
          </li>
        )
      })}
    </ol>
  )
}
