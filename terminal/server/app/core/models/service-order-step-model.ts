import type { Insertable, Selectable, Updateable } from 'kysely'
import type { ServiceOrderStepTable } from '~/server/database/types'

export type ServiceOrderStep = Selectable<ServiceOrderStepTable>
export type UpdateServiceOrderStep = Updateable<ServiceOrderStepTable>
export type NewServiceOrderStep = Insertable<ServiceOrderStepTable>
