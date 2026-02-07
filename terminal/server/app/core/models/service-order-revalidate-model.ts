import type { Insertable, Selectable, Updateable } from 'kysely'
import type { ServiceOrderRevalidateTable } from '~/server/database/types'

export type ServiceOrderRevalidate = Selectable<ServiceOrderRevalidateTable>
export type NewServiceOrderRevalidate = Insertable<ServiceOrderRevalidateTable>
export type UpdateServiceOrderRevalidate = Updateable<ServiceOrderRevalidateTable>
