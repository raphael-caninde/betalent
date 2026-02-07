import type { ActionStep } from '@clickmax/flows-sdk'
import type { ReactNode } from 'react'
import { TagAction } from '@/widgets/canvas/nodes/action-node/steps/tag'
import { AddList } from './steps/contact-list/add-list'
import { RemoveList } from './steps/contact-list/remove-list'

interface ActionNodeDataProps {
  steps: ActionStep
}

type ActionComponent<S extends ActionStep> = (props: { step: S }) => ReactNode

const stepsComponents = {
  addContactToList: ({ step }) => <AddList step={step} />,
  addTag: ({ step }) => <TagAction step={step} />,
  removeContactFromList: ({ step }) => <RemoveList step={step} />,
  removeTag: ({ step }) => <TagAction step={step} />,
  debug: ({ step }) => <div>Debug: {JSON.stringify(step)}</div>,
} satisfies {
  [A in ActionStep['action']]: ActionComponent<Extract<ActionStep, { action: A }>>
}

export function ActionNodeSteps({ steps }: ActionNodeDataProps) {
  const Component = stepsComponents[steps.action] as ActionComponent<ActionStep>
  return <Component key={steps.id} step={steps} />
}
