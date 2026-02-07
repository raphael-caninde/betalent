import type { Insertable, Updateable } from 'kysely'
import type { ServiceOrderQuestionAnswerTable } from '~/server/database/types'

export type NewServiceOrderQuestionAnswer = Insertable<ServiceOrderQuestionAnswerTable>
export type UpdateServiceOrderQuestionAnswer = Updateable<ServiceOrderQuestionAnswerTable>
