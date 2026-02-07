import type { Insertable, Selectable, Updateable } from 'kysely'
import type { UserTable } from '~/server/database/types'

export type User = Selectable<UserTable>
export type NewUser = Insertable<UserTable>
export type UserUpdate = Updateable<UserTable>
