import type { TriggerStep } from '@clickmax/flows-sdk'

export * from './broadcast'
export * from './channel'
export * from './event'

export const isTriggerStep = (step: unknown): step is OptionalStep<TriggerStep> =>
  (step as OptionalStep<TriggerStep> | undefined)?.type === 'trigger'
