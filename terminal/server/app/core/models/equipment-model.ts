import type { Insertable, Selectable, Updateable } from 'kysely'
import type { EquipmentTable } from '~/server/database/types'

export type Equipment = Selectable<EquipmentTable>
export type NewEquipment = Insertable<EquipmentTable>
export type UpdateEquipment = Updateable<EquipmentTable>
