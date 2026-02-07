import type { Conditional, ConditionalStepSchema } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'

export interface ConditionalStepMetadata {
  originalStatements?: Conditional[]
}

export type ConditionalType = ConditionalStepSchema['input']['statements'][number]['type']
export type TConditional<T extends ConditionalType> = Extract<Conditional, { type: T }>

export const isConditionalStep = isStepType<ConditionalStepSchema>(
  (step) => step?.type === 'conditional',
)

export function getConditionalsByType<T extends ConditionalType>(
  { input }: OptionalStep<ConditionalStepSchema>,
  type: T,
) {
  return input?.statements?.filter((s): s is TConditional<T> => s.type === type) ?? []
}

export function getConditionalsByTypes<T extends ConditionalType>(
  { input }: OptionalStep<ConditionalStepSchema>,
  ...type: T[]
) {
  return input?.statements?.filter((s): s is TConditional<T> => type.includes(s.type as T)) ?? []
}

const typePropMap = {
  tagApplied: 'tagId',
  belongsToList: 'listId',
  matchLeadAttribute: null,
  matchOffer: null,
  matchReply: null,
  matchStateVariable: null,
  pageVisited: null,
} satisfies {
  [T in ConditionalType]: Exclude<keyof TConditional<T>, 'type'> | null
}

export function updateImportedConditionals<T extends ConditionalType>(
  step: ConditionalStepSchema,
  type: T,
  match: string,
  replace: string,
) {
  const meta = getStepMetadata(step)
  const { statements } = step.input
  const originalStatements = meta?.originalStatements ?? statements

  const newStatements = originalStatements.map((s, i) => {
    const prop = typePropMap[type]

    if (s.type !== type || !prop) return statements[i]

    const value = s[prop as keyof Conditional]

    if (value !== match) return statements[i]

    return { type, [prop]: replace }
  })

  return { originalStatements, statements: newStatements }
}
