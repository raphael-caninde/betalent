import type { Insertable, Selectable, Updateable } from 'kysely'
import type { ServiceOrderTeamTable } from '~/server/database/types'

export type ServiceOrderTeam = Selectable<ServiceOrderTeamTable>
export type NewServiceOrderTeam = Insertable<ServiceOrderTeamTable>
export type ServiceOrderTeamUpdate = Updateable<ServiceOrderTeamTable>
