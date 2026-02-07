import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import Client from 'App/Models/Client'
import { actionsContent } from 'App/Models/ClientLog'
import MockResolution from 'App/Models/MockResolution'
import MockResponses from 'App/Models/MockResponses'
import MockResponsesTraining from 'App/Models/MockResponsesTraining'
import Question from 'App/Models/Question'
import QuestionResponse from 'App/Models/QuestionResponse'
import { getSubMattersOrderedByMattersAndDisciplines } from 'App/Repositories/Client/QuestionRepository'
import { DashboardValidator } from 'App/Validators/dashboardClient/DashboardValidator'
import Printf from 'App/utils/Printf'
import { DateTime } from 'luxon'

export default class DashboardController {
  public async index({ response, auth, request }: HttpContextContract) {
    const user = auth.user as Client
    const {
      dateInterval,
      lastResolutions,
      disciplineIds,
      matterIds,
      subMatterIds,
      yearIds,
      positionIds,
      juryIds,
      institutionIds,
      articleIds,
    } = await request.validate(DashboardValidator)

    const disciplines = disciplineIds ? disciplineIds.split(',').map(Number) : []
    const matters = matterIds ? matterIds.split(',').map(Number) : []
    const subMatters = subMatterIds ? subMatterIds.split(',').map(Number) : []
    const year = yearIds ? yearIds.split(',').map(Number) : []
    const position = positionIds ? positionIds.split(',').map(Number) : []
    const jury = juryIds ? juryIds.split(',').map(Number) : []
    const institution = institutionIds ? institutionIds.split(',').map(Number) : []
    const article = articleIds ? articleIds.split(',').map(Number) : []

    const subMattersRequested: Array<number> =
      subMatters.length !== 0
        ? subMatters
        : await getSubMattersOrderedByMattersAndDisciplines(matters, disciplines)

    let questionIds: Array<number> = []

    const hasFilter =
      disciplines.length !== 0 ||
      matters.length !== 0 ||
      subMatters.length !== 0 ||
      year.length !== 0 ||
      position.length !== 0 ||
      jury.length !== 0 ||
      institution.length !== 0 ||
      article.length !== 0

    if (hasFilter) {
      const questions = await Question.query()
        .select('id')
        .if(yearIds, (yearIfBuilder) =>
          yearIfBuilder.whereHas('filters', (filterQuery) => filterQuery.whereIn('filter_id', year))
        )
        .if(positionIds, (posIfBuilder) =>
          posIfBuilder.whereHas('filters', (filterQuery) =>
            filterQuery.whereIn('filter_id', position)
          )
        )
        .if(juryIds, (juryIfBuilder) =>
          juryIfBuilder.whereHas('filters', (filterQuery) => filterQuery.whereIn('filter_id', jury))
        )
        .if(institutionIds, (instIfBuilder) =>
          instIfBuilder.whereHas('filters', (filterQuery) =>
            filterQuery.whereIn('filter_id', institution)
          )
        )
        .if(articleIds, (articleIfBuilder) =>
          articleIfBuilder.whereHas('filters', (filterQuery) =>
            filterQuery.whereIn('filter_id', article)
          )
        )
        .if(subMattersRequested.length !== 0, (tagsIfBuilder) =>
          tagsIfBuilder.whereHas('subMatters', (subMatterQuery) =>
            subMatterQuery.whereIn('sub_matter_id', subMattersRequested)
          )
        )

      questionIds = questions.map((question) => question.id)
    }
    const interval = {
      today: {},
      oneDay: { day: 1 },
      week: { week: 1 },
      halfMonth: { week: 2 },
      month: { month: 1 },
    }[dateInterval!]
    const lastDays = DateTime.now()
      .startOf('day')
      .minus(interval || { month: 1 })
      .toISODate()

    const dateRangeQuery = (query) =>
      query
        .from(
          Database.raw(`(
            SELECT
              ADDDATE('2015-01-01', t3*1000 + t2*100 + t1*10 + t0) gen_date
            FROM
              (SELECT 0 t0 UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) t0,
              (SELECT 0 t1 UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) t1,
              (SELECT 0 t2 UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) t2,
              (SELECT 0 t3 UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) t3
          ) v`)
        )
        .select('v.gen_date as date')
        .whereBetween('v.gen_date', ['2015-01-01', DateTime.now().toSQLDate()])
        .orderBy('v.gen_date')

    const mockResponseQuery = (query, historic) => {
      const select = [
        Database.raw(`
        COUNT(CASE WHEN mock_responses.client_response = questions.is_true THEN 1 END) as correctTotalQuestions,
        COUNT(CASE WHEN mock_responses.client_response != questions.is_true THEN 1 END) as incorrectTotalQuestions,
        COUNT(*) as totalQuestions`),
      ]

      if (historic) {
        select.push(Database.raw(`DATE(mock_responses.created_at) as date`))
      }

      query
        .from('mock_responses')
        .select(...select)
        .join('mock_resolutions', 'mock_responses.resolution_id', 'mock_resolutions.id')
        .join('questions', 'mock_responses.question_id', 'questions.id')
        .if(hasFilter, (questionIfBuilder) =>
          questionIfBuilder.whereIn('mock_responses.question_id', questionIds)
        )
        .where('mock_resolutions.client_id', user.id)
        .where('mock_responses.created_at', '>=', '2023-06-26')
        .if(dateInterval && dateInterval !== 'all', (builder) =>
          builder.where('mock_responses.created_at', '>=', lastDays!)
        )
      if (historic) {
        query.where('mock_responses.created_at', '>=', lastDays!)
        query.groupBy('date')
      }
    }

    const mockTrainingResponseQuery = (query, historic) => {
      const select = [
        Database.raw(`
        COUNT(CASE WHEN mock_responses_trainings.client_response = questions.is_true THEN 1 END) as correctTotalQuestions,
        COUNT(CASE WHEN mock_responses_trainings.client_response != questions.is_true THEN 1 END) as incorrectTotalQuestions,
        COUNT(*) as totalQuestions`),
      ]

      if (historic) {
        select.push(Database.raw(`DATE(mock_responses_trainings.created_at) as date`))
      }

      query
        .from('mock_responses_trainings')
        .select(...select)
        .join('questions', 'mock_responses_trainings.question_id', 'questions.id')
        .if(hasFilter, (questionIfBuilder) =>
          questionIfBuilder.whereIn('mock_responses_trainings.question_id', questionIds)
        )
        .where('mock_responses_trainings.client_id', user.id)
        .if(dateInterval && dateInterval !== 'all', (builder) =>
          builder.where('mock_responses_trainings.created_at', '>=', lastDays!)
        )
      if (historic) {
        query.where('mock_responses_trainings.created_at', '>=', lastDays!)
        query.groupBy('date')
      }
    }

    const questionResponsesQuery = (query, historic = false) => {
      const select = [
        Database.raw(`
        COUNT(CASE WHEN question_responses.client_response = questions.is_true THEN 1 END) as correctTotalQuestions,
        COUNT(CASE WHEN question_responses.client_response != questions.is_true THEN 1 END) as incorrectTotalQuestions,
        COUNT(*) as totalQuestions`),
      ]

      if (historic) {
        select.push(Database.raw(`DATE(question_responses.created_at) as date`))
      }

      query
        .from('question_responses')
        .select(...select)
        .join('questions', 'question_responses.question_id', 'questions.id')
        .if(hasFilter, (questionIfBuilder) =>
          questionIfBuilder.whereIn('question_responses.question_id', questionIds)
        )
        .where('question_responses.client_id', user.id)
        .if(dateInterval && dateInterval !== 'all', (builder) =>
          builder.where('question_responses.created_at', '>=', lastDays!)
        )
      if (historic) {
        query.where('question_responses.created_at', '>=', lastDays!)
        query.groupBy('date')
      }
    }

    const subQuery = Database.from('question_responses')
      .select(
        'question_responses.question_id',
        'question_responses.client_response',
        'questions.is_true'
      )
      .join('questions', 'question_responses.question_id', 'questions.id')
      .where('question_responses.client_id', user.id)
      .where('question_responses.is_current', 1)

    if (dateInterval && dateInterval !== 'all') {
      subQuery.where('question_responses.created_at', '>=', lastDays!)
    }

    if (hasFilter) {
      subQuery.whereIn('question_responses.question_id', questionIds)
    }

    const countTotals = await Database.from(subQuery.as('combined_responses'))
      .select(
        Database.raw(
          'COUNT(DISTINCT CASE WHEN client_response = is_true THEN question_id END) as "totalCorrect"'
        ),
        Database.raw(
          'COUNT(DISTINCT CASE WHEN client_response != is_true THEN question_id END) as "totalIncorrect"'
        )
      )
      .countDistinct('question_id as total');

      const mockResponsesQuery = MockResponses.query()
      .join('mock_resolutions', 'mock_responses.resolution_id', 'mock_resolutions.id')
      .where('mock_resolutions.client_id', user.id)
    
    if (dateInterval && dateInterval !== 'all') {
      mockResponsesQuery.where('mock_responses.created_at', '>=', lastDays)
    }
    
    const mockResponsesCount = await mockResponsesQuery.count('mock_responses.id as total_mock_responses')
    
    const mockResponsesUniqueQuestionsCount = await mockResponsesQuery
      .countDistinct('mock_responses.question_id as unique_questions_count')
    
    const mockResponsesTrainingsQuery = MockResponsesTraining.query()
      .where('client_id', user.id)
    
    if (dateInterval && dateInterval !== 'all') {
      mockResponsesTrainingsQuery.where('created_at', '>=', lastDays!)
    }
    
    const mockResponsesTrainingsCount = await mockResponsesTrainingsQuery
      .count('id as total_mock_responses_trainings')
    
    const mockResponsesTrainingsUniqueQuestionsCount = await mockResponsesTrainingsQuery
      .countDistinct('question_id as unique_questions_count')
    
    const mockResponseTotals = {
      ...countTotals[0],
      totalMockResponses: Number(mockResponsesCount[0].$extras.total_mock_responses) || 0,
      totalMockResponsesTrainings: Number(mockResponsesTrainingsCount[0].$extras.total_mock_responses_trainings) || 0,
      uniqueMockResponsesQuestions: Number(mockResponsesUniqueQuestionsCount[0].$extras.unique_questions_count) || 0,
      uniqueMockResponsesTrainingsQuestions: Number(mockResponsesTrainingsUniqueQuestionsCount[0].$extras.unique_questions_count) || 0,
      
      totalAllMockResponses: (Number(mockResponsesCount[0].$extras.total_mock_responses) || 0) + 
                            (Number(mockResponsesTrainingsCount[0].$extras.total_mock_responses_trainings) || 0),
      
      totalUniqueQuestions: (Number(mockResponsesUniqueQuestionsCount[0].$extras.unique_questions_count) || 0) + 
                            (Number(mockResponsesTrainingsUniqueQuestionsCount[0].$extras.unique_questions_count) || 0) +
                            (Number(countTotals[0].total))
    };
    
    const totals = await Database.query()
      .with('mock_responses_x', (query) => mockResponseQuery(query, false))
      .with('mock_responses_trainings_x', (query) => mockTrainingResponseQuery(query, false))
      .with('question_responses_x', (query) => questionResponsesQuery(query, false))
      .select(
        Database.raw(`
          (questionResponses.correctTotalQuestions + mockResponsesTrainings.correctTotalQuestions + mockResponses.correctTotalQuestions) as totalCorrect,
          (questionResponses.incorrectTotalQuestions + mockResponsesTrainings.incorrectTotalQuestions + mockResponses.incorrectTotalQuestions) as totalIncorrect,
          (questionResponses.totalQuestions + mockResponsesTrainings.totalQuestions + mockResponses.totalQuestions) as total
      `)
      )
      .from({
        mockResponses: 'mock_responses_x',
        questionResponses: 'question_responses_x',
        mockResponsesTrainings: 'mock_responses_trainings_x',
      })

    const countHistoryTotals = await Database.query()
      .with('date_range', dateRangeQuery)
      .with('mock_responses_x', (query) => mockResponseQuery(query, true))
      .with('mock_responses_trainings_x', (query) => mockTrainingResponseQuery(query, true))
      .with('question_responses_x', (query) => questionResponsesQuery(query, true))
      .select(
        Database.raw(`
        date_range.date,
        (
          IF(question_responses_x.correctTotalQuestions is not null,question_responses_x.correctTotalQuestions,0) +
          IF(mock_responses_trainings_x.correctTotalQuestions is not null, mock_responses_trainings_x.correctTotalQuestions,0) +
          IF(mock_responses_x.correctTotalQuestions is not null, mock_responses_x.correctTotalQuestions, 0)
        ) as totalCorrect,
        (
          IF(question_responses_x.incorrectTotalQuestions is not null,question_responses_x.incorrectTotalQuestions,0) +
          IF(mock_responses_trainings_x.incorrectTotalQuestions is not null, mock_responses_trainings_x.incorrectTotalQuestions,0) +
          IF(mock_responses_x.incorrectTotalQuestions is not null, mock_responses_x.incorrectTotalQuestions, 0)
        ) as totalIncorrect,
        (
          IF(question_responses_x.totalQuestions is not null,question_responses_x.totalQuestions,0) +
          IF(mock_responses_trainings_x.totalQuestions is not null, mock_responses_trainings_x.totalQuestions,0) +
          IF(mock_responses_x.totalQuestions is not null, mock_responses_x.totalQuestions, 0)
        ) as total
      `)
      )
      .from('date_range')
      .leftJoin('question_responses_x', 'question_responses_x.date', 'date_range.date')
      .leftJoin('mock_responses_x', 'mock_responses_x.date', 'date_range.date')
      .leftJoin('mock_responses_trainings_x', 'mock_responses_trainings_x.date', 'date_range.date')
      .where((builder) =>
        builder
          .orWhereNotNull('mock_responses_trainings_x.totalQuestions')
          .orWhereNotNull('question_responses_x.totalQuestions')
          .orWhereNotNull('mock_responses_x.totalQuestions')
      )
      .where('date_range.date', '>=', lastDays!)
      .orderBy('date_range.date', 'desc')

    const lastMockResolutionsQuery = await MockResolution.query()
      .preload('mockExam', (builder) => builder.preload('category'))
      .select('points', 'conclusion_time', 'created_at', 'mock_id')
      .where('client_id', user.id)
      .orderBy('created_at', 'desc')
      .limit(lastResolutions || 3)

    const history: Array<{ date: string; total: number; correct: number }> = countHistoryTotals.map(
      (day) => ({
        date: day.date,
        total: day.total,
        correct: day.totalCorrect,
      })
    )

    const totalAnswers = totals[0].total
    const correctAnswers = totals[0].totalCorrect
    const incorrectAnswers = totals[0].totalIncorrect

    const totalAnswered = mockResponseTotals.totalUniqueQuestions

    return response.ok({
      answered: totalAnswers, // total antigo
      correct: correctAnswers, // corretas antigo
      errors: incorrectAnswers, // erradas antigo
      totalAnswered: totalAnswered, // total unicos
      history: history,
      lastMockResolutions: lastMockResolutionsQuery,
    })
  }

  public async clearHistory({ response, auth }: HttpContextContract) {
    const user = auth.user as Client

    await QuestionResponse.query().where('client_id', user.id).delete()
    await MockResponsesTraining.query().where('client_id', user.id).delete()
    await MockResolution.query().where('client_id', user.id).delete()

    const log = actionsContent['clearHistory']

    user.related('logs').create({
      ...log,
      description: Printf(log.description, DateTime.now().toFormat('DD/MM/yyyy HH:mm')),
    })

    return response.noContent()
  }
}
