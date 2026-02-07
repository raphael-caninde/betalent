import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import { getSubMattersOrderedByMattersAndDisciplines } from 'App/Repositories/Client/QuestionRepository'
import QuestionClientValidator from 'App/Validators/questions/QuestionClientValidator'
import Application from '@ioc:Adonis/Core/Application'
import Env from '@ioc:Adonis/Core/Env'
import fs from 'fs'
import HTMLtoDOCX from 'html-to-docx'

export default class ExportQuestionsController {
  public async store({ request, response }: HttpContextContract) {
    const {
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

    joinQuery =
      questionStatus && questionStatus !== 2
        ? `${joinQuery} INNER JOIN question_responses ON questions.id = question_responses.question_id `
        : joinQuery

    const questionQuery = await Database.rawQuery(
      `
      SELECT questions.id, questions.title, questions.is_true, questions.description, questions.explanation \
      FROM questions \
      ${joinQuery} \
      WHERE \
      ${whereQuery} \
      AND questions.is_accepted = 1 \
      GROUP BY ${groupQuery} \
      ORDER BY ${orderQuery}
      ;`,
      {
        subMattersRequested,
        yearIds: yearIds || '',
        positionIds: positionIds || '',
        juryIds: juryIds || '',
        institutionIds: institutionIds || '',
        articleIds: articleIds || '',
      }
    )

    let html = ''
    for await (const [index, question] of questionQuery[0].entries()) {
      html += `
        <div style="background-color:#adacac;border-radius:20px;">
          <p style="font-weight:bold;margin:0 20px;font-size:16px !important;">
            ${index + 1} - ${question.title
        .trimStart()
        .replace('/font-size:(?:....);|<em>|</em>', '')
        .replace(/<\/?div[^>]*>/g, '')}
          </p>
          <p style="margin:0;font-size:16px !important;">
            ${question.description
              .replace('/font-size:(?:....);|<em>|</em>', '')
              .replace(/<\/?div[^>]*>/g, '')}
          </p>
          <p style="margin:0;font-size:16px !important;">
            ${question.explanation
              .replace('/font-size:(?:....);|<em>|</em>', '')
              .replace(/<\/?div[^>]*>/g, '')}
          </p>
        </div>
      `
    }
    const buffer = await HTMLtoDOCX(html, '', {
      table: { row: { canSplit: true } },
      fontSize: 12,
      complexScriptFontSize: 12,
      pageNumber: true,
    })

    const path = Application.makePath(
      Env.get('NODE_ENV') === 'production' ? '..' : '',
      'tmp',
      'exports',
      'export.docx'
    )

    fs.writeFileSync(path, buffer)

    return response.attachment(path, 'export.docx')
  }
}
