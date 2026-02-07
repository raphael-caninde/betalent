import type { Insertable, Selectable, Updateable } from 'kysely'
import type { StepTable } from '~/server/database/types'

export type Step = Selectable<StepTable>
export type NewStep = Insertable<StepTable>
export type UpdateStep = Updateable<StepTable>
