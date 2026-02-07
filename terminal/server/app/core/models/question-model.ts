import type { Insertable, Selectable, Updateable } from 'kysely'
import type { QuestionTable } from '~/server/database/types'

export type Question = Selectable<QuestionTable>
export type NewQuestion = Insertable<QuestionTable>
export type QuestionUpdate = Updateable<QuestionTable>
