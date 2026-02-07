import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import { getSubMattersOrderedByMattersAndDisciplines } from 'App/Repositories/Client/QuestionRepository'
import QuestionClientValidator from 'App/Validators/questions/QuestionClientValidator'

export default class GeneralQuestionsController {
  public async index({ request, response, params }: HttpContextContract) {
    const { page } = params
    const {
      limit = 20,
      disciplineIds,
      matterIds,
      subMatterIds,
      yearIds,
      positionIds,
      juryIds,
      institutionIds,
      articleIds,
      questionStatus,
      noOrder,
      search,
    } = await request.validate(QuestionClientValidator)

    const disciplines = disciplineIds ? disciplineIds.split(',').map(Number) : []
    const matters = matterIds ? matterIds.split(',').map(Number) : []
    const subMatters = subMatterIds ? subMatterIds.split(',').map(Number) : []

    const subMattersRequested: Array<number> =
      subMatters.length !== 0
        ? subMatters
        : await getSubMattersOrderedByMattersAndDisciplines(matters, disciplines)

    let joinQuery =
      subMattersRequested.length !== 0
        ? 'INNER JOIN question_sub_matters ON question_sub_matters.question_id = questions.id'
        : ''

    let whereQuery =
      subMattersRequested.length !== 0
        ? 'question_sub_matters.sub_matter_id IN (:subMattersRequested)'
        : '1'

    const orderQuery = noOrder
      ? 'RAND()'
      : subMattersRequested.length !== 0
      ? 'FIELD(question_sub_matters.sub_matter_id, :subMattersRequested), question_sub_matters.position, questions.id'
      : 'questions.id'

    const groupQuery = noOrder ? 'questions.id' : orderQuery

    const filters = [
      { ids: yearIds },
      { ids: positionIds },
      { ids: juryIds },
      { ids: institutionIds },
      { ids: articleIds },
    ].filter((filter) => filter.ids)

    for (const filter of filters) {
      whereQuery += ` AND questions.id IN (SELECT question_filters.question_id \
      FROM question_filters \
      WHERE question_filters.filter_id IN (${filter.ids}))`
    }

    if (search) {
      whereQuery += ` AND questions.title LIKE '%${search}%'`
    }

    joinQuery =
      questionStatus && questionStatus !== 2
        ? `${joinQuery} INNER JOIN question_responses ON questions.id = question_responses.question_id `
        : joinQuery

    const questionQuery = await Database.rawQuery(
      `
    SELECT questions.id, questions.title, count(*) OVER() as total \
        FROM questions \
        ${joinQuery} \
        WHERE \
        ${whereQuery} \
        AND questions.is_accepted = 1 \
        GROUP BY ${groupQuery} \
        ORDER BY ${orderQuery} \
        LIMIT ${limit || 20} \
        OFFSET ${(page - 1) * (limit || 20)};`,
      {
        subMattersRequested,
        yearIds: yearIds || '',
        positionIds: positionIds || '',
        juryIds: juryIds || '',
        institutionIds: institutionIds || '',
        articleIds: articleIds || '',
      }
    )

    const nextPage = Number(page) + 1

    return response.ok({
      questions: questionQuery[0].map(({ id, title }) => ({
        id,
        title,
      })),
      meta: {
        nextPage,
        perPage: limit,
        total: questionQuery[0][0] ? questionQuery[0][0].total : 0,
        lastPage: questionQuery[0][0] ? Math.ceil(questionQuery[0][0].total / limit) : 0,
      },
    })
  }
}
