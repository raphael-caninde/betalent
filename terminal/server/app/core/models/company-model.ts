import type { Insertable, Selectable, Updateable } from 'kysely'
import type { CompanyTable } from '~/server/database/types'

export type Company = Selectable<CompanyTable>
export type NewCompany = Insertable<CompanyTable>
export type UpdateCompany = Updateable<CompanyTable>
