import type { Insertable, Selectable, Updateable } from 'kysely'
import type { ServiceOrderConfinedSpaceTable } from '~/server/database/types'

export type ServiceOrderConfinedSpace = Selectable<ServiceOrderConfinedSpaceTable>
export type NewServiceOrderConfinedSpace = Insertable<ServiceOrderConfinedSpaceTable>
export type UpdateServiceOrderConfinedSpace = Updateable<ServiceOrderConfinedSpaceTable>
