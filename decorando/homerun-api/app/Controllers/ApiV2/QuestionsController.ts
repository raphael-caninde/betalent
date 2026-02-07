import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Question from 'App/Models/Question'
import QuestionResponse from 'App/Models/QuestionResponse'
import { getSubMattersOrderedByMattersAndDisciplines } from '../../Repositories/Client/QuestionRepository'
import he from 'he'
import Database from '@ioc:Adonis/Lucid/Database'
import { QuestionResponsesValidator } from 'App/Validators/clients/QuestionValidator'
import { string } from '@ioc:Adonis/Core/Helpers'
import Client from 'App/Models/Client'
import QuestionClientValidator from 'App/Validators/questions/QuestionClientValidator'
import { getDailyQuestions, hasClientPaidClasses } from 'App/Repositories/Client/ClientRepository'
import Redis from '@ioc:Adonis/Addons/Redis'
import Tracking from 'App/Models/Tracking'
import { DateTime } from 'luxon'
import { validateAppAccess } from 'App/utils/AppAccessControl'
import { trace } from '@opentelemetry/api'

export default class QuestionsController {
  public async index({ response, request, auth, params }: HttpContextContract) {
    const user = auth.user as Client
    const { page } = params
    const {
      limit,
      disciplineIds,
      matterIds,
      subMatterIds,
      yearIds,
      positionIds,
      juryIds,
      institutionIds,
      articleIds,
      questionStatus,
      questionComment,
      noOrder,
      seed = Math.random().toString(36).substring(2),
    } = await request.validate(QuestionClientValidator)

    const hasAccess = await validateAppAccess(user, request, response)
    if (!hasAccess) return

    const disciplines = disciplineIds ? disciplineIds.split(',').map(Number) : []
    const matters = matterIds ? matterIds.split(',').map(Number) : []
    const subMatters = subMatterIds ? subMatterIds.split(',').map(Number) : []

    const subMattersRequested: Array<number> =
      subMatters.length !== 0
        ? subMatters
        : await getSubMattersOrderedByMattersAndDisciplines(matters, disciplines)

    let joinQuery = 'LEFT JOIN question_sub_matters qsm ON qsm.question_id = q.id'
    let whereQuery = '1'

    if (disciplineIds?.length && matters.length && !subMattersRequested.length) {
      whereQuery = 'qsm.sub_matter_id IN (0)'
    }
    if (subMattersRequested.length) {
      whereQuery = ' AND qsm.sub_matter_id IN (:subMattersRequested)'
    }

    const filters = [
      { ids: yearIds },
      { ids: positionIds },
      { ids: juryIds },
      { ids: institutionIds },
      { ids: articleIds },
    ].filter((filter) => filter.ids)

    for (const filter of filters) {
      whereQuery += ` AND q.id IN (SELECT question_filters.question_id \
        FROM question_filters \
        WHERE question_filters.filter_id IN (${filter.ids}))`
    }

    if (questionComment === 1) {
      joinQuery += ' inner join question_comments on :userID = question_comments.client_id'
      whereQuery += ' AND q.id = question_comments.question_id'
    } else if (questionComment === 2) {
      joinQuery += ' inner join question_reminders on :userID = question_reminders.client_id'
      whereQuery += ' AND q.id = question_reminders.question_id'
    }

    let questionsJoin = false

    switch (String(questionStatus)) {
      case '1': // ANSWERED
        whereQuery += ' AND q.id IN (SELECT question_id FROM latest_unified_response WHERE rn = 1) '
        questionsJoin = true
        break

      case '2': // UNANSWERED
        whereQuery +=
          ' AND q.id NOT IN (SELECT question_id FROM latest_unified_response WHERE rn = 1) '
        break

      case '3': // CORRECT
        whereQuery +=
          ' AND q.id IN (SELECT question_id FROM latest_unified_response WHERE rn = 1 AND is_correct = 1) '
        questionsJoin = true
        break

      case '4': // INCORRECT
        whereQuery +=
          ' AND q.id IN (SELECT question_id FROM latest_unified_response WHERE rn = 1 AND is_correct = 0) '
        questionsJoin = true
        break
    }

    if (questionsJoin) {
      joinQuery = `${joinQuery} INNER JOIN question_responses ON q.id = question_responses.question_id `
    }

    if (whereQuery.trim().startsWith('AND')) {
      whereQuery = '1 ' + whereQuery
    }

    const queryParams = {
      userID: user.id,
      subMattersRequested,
      yearIds: yearIds || '',
      positionIds: positionIds || '',
      juryIds: juryIds || '',
      institutionIds: institutionIds || '',
      articleIds: articleIds || '',
      seed: seed || '',
    }

    const unifiedResponses = `
      WITH unified_responses AS (
        SELECT
            qr.question_id,
            qr.client_id,
            qr.is_correct,
            qr.created_at AS created_at
        FROM question_responses qr
        WHERE qr.client_id = :userID

        UNION ALL

        SELECT
            mrt.question_id,
            mrt.client_id,
            (mrt.client_response = q.is_true) AS is_correct,
            mrt.created_at
        FROM mock_responses_trainings mrt
        JOIN questions q ON mrt.question_id = q.id
        WHERE mrt.client_id = :userID

        UNION ALL

        SELECT
            mr.question_id,
            mres.client_id,
            (mr.client_response = q.is_true) AS is_correct,
            mr.created_at
        FROM mock_responses mr
        JOIN mock_resolutions mres ON mr.resolution_id = mres.id
        JOIN questions q ON mr.question_id = q.id
        WHERE mres.client_id = :userID
      ),
      latest_unified_response AS (
        SELECT *,
                ROW_NUMBER() OVER(PARTITION BY question_id ORDER BY created_at DESC) as rn
        FROM unified_responses
        WHERE client_id = :userID
      )`

    let orderQuery: string
    let idsToFilterAndOrder = ''

    if (noOrder) {
      const result = await Database.rawQuery(
        `${unifiedResponses}
        SELECT q.id
        FROM questions q
        ${joinQuery}
        WHERE ${whereQuery} AND q.is_accepted = 1
        GROUP BY q.id
        ORDER BY MD5(CONCAT(q.id, :seed))
        LIMIT ${limit || 20}
        OFFSET ${(page - 1) * (limit || 20)};`,
        queryParams
      )

      idsToFilterAndOrder = result[0].map((row) => row.id).join(', ')

      orderQuery = idsToFilterAndOrder ? `FIELD(q.id, ${idsToFilterAndOrder})` : 'q.id'
    } else if (subMattersRequested.length !== 0) {
      orderQuery = 'FIELD(qsm.sub_matter_id, :subMattersRequested), qsm.position, q.id'
    } else {
      orderQuery = 'q.id'
    }

    if (
      joinQuery.includes('INNER JOIN question_responses ON q.id = question_responses.question_id')
    ) {
      joinQuery = joinQuery.replace(
        /INNER JOIN question_responses.*?(?=LEFT JOIN|$|INNER JOIN)/i,
        ''
      )
    }

    let totalQuery: any
    let questionQuery: any

    if (noOrder) {
      const [totalResult, questionResult] = await Promise.all([
        Database.rawQuery(
          `${unifiedResponses}
          SELECT COUNT(DISTINCT q.id) as total
          FROM questions q
          ${joinQuery}
          WHERE ${whereQuery} AND q.is_accepted = 1;`,
          queryParams
        ),
        await Database.rawQuery(
          `${unifiedResponses}
        SELECT
          q.id,
          q.title,
          q.description,
          qsm.sub_matter_id,
          qsm.position,

          (
            SELECT COUNT(*)
            FROM question_comments qc
            WHERE qc.question_id = q.id
          ) AS commentsCount,

          (
            SELECT COUNT(*)
            FROM question_reminders qr
            WHERE qr.client_id = :userID
              AND qr.question_id = q.id
          ) AS remindersCount,

          (
            SELECT NOT lur.is_correct
            FROM latest_unified_response lur
            WHERE lur.question_id = q.id
            LIMIT 1
          ) AS lastResponseIncorrect

        FROM questions q
        ${joinQuery}
        WHERE ${whereQuery} AND q.is_accepted = 1 AND q.id IN (${idsToFilterAndOrder || '0'})
        ORDER BY ${orderQuery}
        LIMIT ${limit || 20};`,
          queryParams
        ),
      ])

      totalQuery = totalResult
      questionQuery = questionResult
    } else {
      const [totalResult, questionResult] = await Promise.all([
        Database.rawQuery(
          `${unifiedResponses}
          SELECT COUNT(DISTINCT q.id) as total
          FROM questions q
          ${joinQuery}
          WHERE ${whereQuery} AND q.is_accepted = 1;`,
          queryParams
        ),
        Database.rawQuery(
          `${unifiedResponses}
          SELECT
            q.id,
            q.title,
            q.description,
            qsm.sub_matter_id,
            qsm.position,

            (
              SELECT COUNT(*)
              FROM question_comments qc
              WHERE qc.question_id = q.id
            ) AS commentsCount,

            (
              SELECT COUNT(*)
              FROM question_reminders qr
              WHERE qr.client_id = :userID
                AND qr.question_id = q.id
            ) AS remindersCount,

            (
              SELECT NOT lur.is_correct
              FROM latest_unified_response lur
              WHERE lur.question_id = q.id
              LIMIT 1
            ) AS lastResponseIncorrect

          FROM questions q
          ${joinQuery}
          WHERE ${whereQuery} AND q.is_accepted = 1
          ORDER BY ${orderQuery}
          LIMIT ${limit || 20}
          OFFSET ${(page - 1) * (limit || 20)};`,
          queryParams
        ),
      ])

      totalQuery = totalResult
      questionQuery = questionResult
    }

    const nextPage = Number(page) + 1

    return response.ok({
      questions: questionQuery,
      questionTotal: totalQuery[0][0].total,
      nextPage,
      seed,
    })
  }

  public async store({ request, response, auth }: HttpContextContract) {
    const span = trace.getActiveSpan()
    const user = auth.user as Client
    const { questionId, clientResponse } = await request.validate(QuestionResponsesValidator)

    const questionQuery = await Question.query({ connection: 'clientsPriority' })
      .where('id', questionId)
      .first()

    if (questionQuery === null) {
      return response.abort({ errorMessage: 'Questão não encontrada' }, 401)
    }

    const client = auth.user as Client
    const isWeb = request.header('platform') ? request.header('platform') === 'web' : 'web'

    const hasPaidClasses = await hasClientPaidClasses(client)

    if (span) {
      span.setAttributes({
        'user.isPaid': !!hasPaidClasses,
      })
    }

    if (!hasPaidClasses) {
      const hasAccess = await validateAppAccess(user, request, response)
      if (!hasAccess) return

      const today = DateTime.now().toISODate()
      const hasExpiredAppAccess = user.appFreeAccess?.toISODate()! < today

      const dailyQuestions = await getDailyQuestions(client.id)
      const hasMoreThanTwentyAnswersToday = dailyQuestions >= 20

      if (hasMoreThanTwentyAnswersToday && hasExpiredAppAccess && isWeb) {
        if (span) {
          span.addEvent('user_has_more_than_twenty_answers_today', {
            'user.dailyQuestions': dailyQuestions,
            'user.appFreeAccess': user.appFreeAccess?.toISODate()!,
          })
        }

        return response.abort(
          {
            errorMessage: 'Você já respondeu 20 questões hoje, tente novamente amanhã!',
          },
          406
        )
      }
    }

    const hasSevenQuestionsCtaToday = await Tracking.query({ connection: 'clientsPriority' })
      .where('client_id', user.id)
      .where('action', 'freeSevenQuestionsModalCTA')
      .where('created_at', new Date())
      .first()

    let showCorrectQuestionsPopup = false

    const answerQuery = await QuestionResponse.query({ connection: 'clientsPriority' })
      .where('question_id', questionId)
      .andWhere('client_id', user.id)
      .count('* as total')
      .first()

    const totalAnswer = answerQuery?.$extras.total
    const questionComment = questionQuery.explanation

    const answerStrong = questionComment.split('</strong>')[0]
    const answerString = questionComment.replace(`${answerStrong}</strong>`, '')

    const commentStrongFormatted = answerString
      .replace(/<\/strong>/g, '** ')
      .replace(/<strong>/g, '**')

    const descriptionFormatted = string.excerpt(
      commentStrongFormatted,
      commentStrongFormatted.length
    )

    const commentFormated = he.decode(descriptionFormatted)

    if (totalAnswer > 0) {
      await QuestionResponse.query({ connection: 'clientsPriority' })
        .where('question_id', questionId)
        .andWhere('client_id', user.id)
        .max('id')
        .update({ isCurrent: 0 })
    }

    const answer: boolean = Boolean(questionQuery.isTrue) === clientResponse ? true : false

    if (!hasPaidClasses) {
      const correctQuestions = await Redis.get(`${user.id}_correct`)
      const incorrectQuestions = await Redis.get(`${user.id}_incorrect`)
      if (
        (!correctQuestions && !incorrectQuestions) ||
        Number(correctQuestions) + Number(incorrectQuestions) === 10
      ) {
        await Redis.set(`${user.id}_correct`, 0)
        await Redis.set(`${user.id}_incorrect`, 0)
      }
    }

    await Redis.incr(answer ? `${user.id}_correct` : `${user.id}_incorrect`)

    if (
      Number(await Redis.get(`${user.id}_correct`)) >= 7 &&
      Number(await Redis.get(`${user.id}_incorrect`)) +
        Number(await Redis.get(`${user.id}_correct`)) ===
        10 &&
      !hasSevenQuestionsCtaToday
    ) {
      showCorrectQuestionsPopup = true
    }

    await QuestionResponse.create(
      {
        questionId: Number(questionId),
        clientId: user.id,
        clientResponse: clientResponse,
        isCorrect: Boolean(answer),
        isCurrent: true,
      },
      {
        connection: 'clientsPriority',
      }
    )

    return response.ok({
      questionId: questionId,
      isCorrect: Boolean(answer),
      answerResponse: commentFormated,
      showCorrectQuestionsPopup: showCorrectQuestionsPopup,
      answerHtml: questionQuery?.explanation,
    })
  }
}
