import type { Step } from '@clickmax/flows-sdk'

export interface BaseStepDrawer {
  stepId: string
}

export interface DetailsStepDrawer<S extends Step> {
  step: OptionalStep<S>
}
