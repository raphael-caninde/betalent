import type { Insertable, Selectable, Updateable } from 'kysely'
import type { RoleTable } from '~/server/database/types'

export type Role = Selectable<RoleTable>
export type NewRole = Insertable<RoleTable>
export type RoleUpdate = Updateable<RoleTable>
