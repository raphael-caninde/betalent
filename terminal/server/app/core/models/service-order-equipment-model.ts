import type { Insertable, Selectable, Updateable } from 'kysely'
import type { ServiceOrderEquipmentTable } from '~/server/database/types'

export type ServiceOrderEquipment = Selectable<ServiceOrderEquipmentTable>
export type NewServiceOrderEquipment = Insertable<ServiceOrderEquipmentTable>
export type ServiceOrderEquipmentUpdate = Updateable<ServiceOrderEquipmentTable>
