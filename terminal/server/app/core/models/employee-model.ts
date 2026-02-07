import type { Insertable, Selectable, Updateable } from 'kysely'
import type { EmployeeTable } from '~/server/database/types'

export type Employee = Selectable<EmployeeTable>
export type NewEmployee = Insertable<EmployeeTable>
export type UpdateEmployee = Updateable<EmployeeTable>
