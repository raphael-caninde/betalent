import type { Insertable, Selectable, Updateable } from 'kysely'
import type { AreaTable } from '~/server/database/types'

export type Area = Selectable<AreaTable>
export type NewArea = Insertable<AreaTable>
export type UpdateArea = Updateable<AreaTable>
