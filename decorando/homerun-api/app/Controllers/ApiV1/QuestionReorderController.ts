import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import { QuestionReorderValidator } from 'App/Validators/admins/QuestionValidator'

export default class QuestionReorderController {
  public async store({ response, request }: HttpContextContract) {
    const trx = await Database.transaction()

    try {
      const { newPosition, questionId, submatterId } = await request.validate(
        QuestionReorderValidator
      )

      // Busca posição atual da questão
      const current = await trx
        .query()
        .from('question_sub_matters')
        .where('question_id', questionId)
        .andWhere('sub_matter_id', submatterId)
        .select('position')
        .first()

      if (!current) {
        await trx.rollback()
        return response.badRequest({ message: 'question not found' })
      }

      const oldPosition = current.position

      if (oldPosition === newPosition) {
        await trx.rollback()
        return response.badRequest({ message: 'same position' })
      }

      const [lower, higher] =
        oldPosition > newPosition ? [newPosition, oldPosition] : [oldPosition, newPosition]
      console.log({ lower, higher, newPosition })

      if (oldPosition === newPosition) {
        await trx.rollback()
        return response.badRequest({ message: 'same position' })
      }

      if (oldPosition < newPosition) {
        // Movendo para frente: decrementa posições entre oldPosition+1 e newPosition
        await trx
          .rawQuery(
            `
            UPDATE question_sub_matters
            SET position = position - 1
            WHERE sub_matter_id = ?
              AND position BETWEEN ? AND ?
              AND question_id <> ?
            `,
            [submatterId, oldPosition + 1, newPosition, questionId]
          )
          .exec()
      } else {
        // Movendo para trás: incrementa posições entre newPosition e oldPosition-1
        await trx
          .rawQuery(
            `
            UPDATE question_sub_matters
            SET position = position + 1
            WHERE sub_matter_id = ?
              AND position BETWEEN ? AND ?
              AND question_id <> ?
            `,
            [submatterId, newPosition, oldPosition - 1, questionId]
          )
          .exec()
      }

      // Atualiza a posição da questão movida
      await trx
        .query()
        .from('question_sub_matters')
        .where('sub_matter_id', submatterId)
        .andWhere('question_id', questionId)
        .update({ position: newPosition })

      await trx.commit()

      return response.ok({ message: 'reordered successfully' })
    } catch (error) {
      await trx.rollback()
      return response.badRequest(error.messages ?? { message: 'erro interno' })
    }
  }
}
