import type { Insertable, Selectable, Updateable } from 'kysely'
import type { ConfinedSpaceTable } from '~/server/database/types'

export type ConfinedSpace = Selectable<ConfinedSpaceTable>
export type NewConfinedSpace = Insertable<ConfinedSpaceTable>
export type UpdateConfinedSpace = Updateable<ConfinedSpaceTable>
