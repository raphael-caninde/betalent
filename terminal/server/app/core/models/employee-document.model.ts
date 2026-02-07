import type { Insertable, Selectable, Updateable } from 'kysely'
import type { EmployeeDocumentTable } from '~/server/database/types'

export type EmployeeDocument = Selectable<EmployeeDocumentTable>
export type UpdateEmployeeDocument = Updateable<EmployeeDocumentTable>
export type NewEmployeeDocument = Insertable<EmployeeDocumentTable>
