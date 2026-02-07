import type { Insertable, Selectable, Updateable } from 'kysely'
import type { ServiceOrderLogTable } from '~/server/database/types'

export type ServiceOrderLog = Selectable<ServiceOrderLogTable>
export type UpdateServiceOrderLog = Updateable<ServiceOrderLogTable>
export type NewServiceOrderLog = Insertable<ServiceOrderLogTable>
