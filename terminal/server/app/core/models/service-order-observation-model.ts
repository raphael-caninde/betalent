import type { Insertable, Selectable, Updateable } from 'kysely'
import type { ServiceOrderObservationTable } from '~/server/database/types'

export type ServiceOrderObservation = Selectable<ServiceOrderObservationTable>
export type NewServiceOrderObservation = Insertable<ServiceOrderObservationTable>
export type UpdateServiceOrderObservation = Updateable<ServiceOrderObservationTable>
