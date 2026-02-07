import type { SendEmailMessageStep, Step } from '@clickmax/flows-sdk'
import type { ReactNode } from 'react'
import { EmailMessage } from './steps/email-message'

interface EmailNodeStepsProps {
  step: OptionalStep<SendEmailMessageStep>
  interactive: boolean
}

const stepsComponents: Partial<Record<Step['type'], (props: EmailNodeStepsProps) => ReactNode>> = {
  send_message: EmailMessage,
}

export function EmailNodeSteps({ step, interactive }: EmailNodeStepsProps) {
  if (!step.type) return null
  const Component = stepsComponents[step.type]
  if (!Component) return null
  return <Component step={step} interactive={interactive} />
}
