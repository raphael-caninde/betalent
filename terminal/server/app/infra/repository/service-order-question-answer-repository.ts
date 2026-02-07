import type { initDatabase } from '~/server/database/database'
import { ActionLogEnum } from '~/server/types/enums/action-log.enum'
import type { UpdateServiceOrderQuestionAnswer } from '../../core/models/service-order-question-answer-model'

export class ServiceOrderQuestionAnswerRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async copyAndCreate(params: {
    data: UpdateServiceOrderQuestionAnswer
    changedByUserId: string
    serviceOrderId: string
    id: string
  }) {
    const { data, changedByUserId, serviceOrderId, id } = params

    return await this.db.transaction().execute(async (trx) => {
      const questionAnswers = await trx
        .selectFrom('serviceOrderQuestionAnswers')
        .where('id', '=', id)
        .where('deletedAt', 'is', null)
        .selectAll()
        .executeTakeFirstOrThrow()

      const newQuestionAnswers = await trx
        .insertInto('serviceOrderQuestionAnswers')
        .values({
          questionId: questionAnswers.questionId,
          serviceOrderId: serviceOrderId,
          answer: data.answer,
          answerBy: data.answerBy,
          metadata: data.metadata,
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: serviceOrderId,
          action: ActionLogEnum.ANSWER_QUESTION,
          changedByUserId,
          newValue: newQuestionAnswers,
          notes: 'Service Order question answers created',
        })
        .execute()

      return questionAnswers
    })
  }

  async getById(id: string) {
    return await this.db
      .selectFrom('serviceOrderQuestionAnswers')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getQuestionBy(serviceOrderQuestionAnswerId: string) {
    return await this.db
      .selectFrom('questions as q')
      .innerJoin('serviceOrderQuestionAnswers as qa', 'q.id', 'qa.questionId')
      .where('qa.id', '=', serviceOrderQuestionAnswerId)
      .where('q.deletedAt', 'is', null)
      .selectAll('q')
      .executeTakeFirstOrThrow()
  }

  async questionAnswer(params: {
    data: UpdateServiceOrderQuestionAnswer
    changedByUserId: string
    serviceOrderId: string
    id: string
  }) {
    const { data, changedByUserId, serviceOrderId, id } = params

    return await this.db.transaction().execute(async (trx) => {
      const questionAnswers = await trx
        .updateTable('serviceOrderQuestionAnswers')
        .set(data)
        .where('id', '=', id)
        .returningAll()
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: serviceOrderId,
          action: ActionLogEnum.ANSWER_QUESTION,
          changedByUserId,
          newValue: questionAnswers,
          notes: 'Service Order question answers created',
        })
        .execute()

      return questionAnswers
    })
  }

  async duplicateBaixa({ serviceOrderId, serviceType }: { serviceOrderId: string; serviceType: string }) {
    return await this.db.transaction().execute(async (trx) => {
      const questions = await trx
        .selectFrom('questions')
        .where('sectionType', '=', 'BAIXA / ENCERRAMENTO PT')
        .where('servicesType', '=', serviceType)
        .selectAll()
        .orderBy('createdAt')
        .execute()

      // Seleciona o maior valor de subSection para o serviceOrderId informado
      const maxSubSectionResult = await trx
        .selectFrom('serviceOrderQuestionAnswers')
        .where('serviceOrderId', '=', serviceOrderId)
        .select(({ fn }) => [fn.max('subSection').as('maxSubSection')])
        .executeTakeFirst()

      const maxSubSection = maxSubSectionResult?.maxSubSection ?? 0

      await trx
        .insertInto('serviceOrderQuestionAnswers')
        .values(
          questions.map((question) => ({
            serviceOrderId: serviceOrderId,
            questionId: question.id,
            answer: null, // Inicialmente, as respostas são nulas
            metadata: null,
            answerBy: null,
            subSection: maxSubSection + 1,
          })),
        )
        .execute()
    })
  }

  async update(id: string, data: UpdateServiceOrderQuestionAnswer) {
    return await this.db
      .updateTable('serviceOrderQuestionAnswers')
      .set(data)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()
  }
}
