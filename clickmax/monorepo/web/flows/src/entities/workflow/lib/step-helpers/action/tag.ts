import type { AddTagActionStep, RemoveTagActionStep } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'

export const isRemoveTagActionStep = isStepType<RemoveTagActionStep>(
  (step) => step?.action === 'removeTag',
)

export const isAddTagActionStep = isStepType<AddTagActionStep>((step) => step?.action === 'addTag')

export type TagActionStep = RemoveTagActionStep | AddTagActionStep

export const isTagActionStep = isStepType<TagActionStep>(
  (step) => isAddTagActionStep(step) || isRemoveTagActionStep(step),
)

export type PossibleTagActions = TagActionStep['action']

export function normalizeActionTagId(tagId: TagActionStep['input']['tagId'] | undefined) {
  return Array.isArray(tagId) ? tagId : typeof tagId === 'string' ? [tagId] : []
}
