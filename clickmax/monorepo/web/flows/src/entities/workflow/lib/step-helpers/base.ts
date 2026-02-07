import type { Step } from '@clickmax/flows-sdk'
// type narrowing helper

export function isStepType<S extends Step, R = OptionalStep<S>>(
  predicate: (step: OptionalStep<S> | undefined) => boolean,
): (step: unknown) => step is R {
  return predicate as (step: unknown) => step is R
}
