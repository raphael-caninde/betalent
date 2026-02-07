import type { Insertable, Selectable, Updateable } from 'kysely'
import type { WorkspaceTable } from '~/server/database/types'

export type Workspace = Selectable<WorkspaceTable>
export type NewWorkspace = Insertable<WorkspaceTable>
export type UpdateWorkspace = Updateable<WorkspaceTable>
