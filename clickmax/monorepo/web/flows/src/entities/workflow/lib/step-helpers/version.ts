import type { Step } from '@clickmax/flows-sdk'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import { isTimeoutStep, TIMEOUT_VERSION } from '@/entities/workflow/lib/step-helpers/timeout'

export function getStepVersion<S extends Step>(step: OptionalStep<S>) {
  const metadata = getStepMetadata(step) as { version: number } | undefined

  return metadata?.version ?? 0
}

export function isStepLatestVersion<S extends Step>(step: OptionalStep<S>) {
  const version = getStepVersion(step)

  if (isTimeoutStep(step)) return version === TIMEOUT_VERSION

  return true
}
