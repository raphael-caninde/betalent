import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Question from 'App/Models/Question'
import { QuestionSubMatterValidator } from 'App/Validators/submatters/SubMatterSimulatedValidator'

export default class QuestionsController {
  public async index({ response, request }: HttpContextContract) {
    const {
      submatterIds,
      search,
      mockId,
      page,
      limit,
      yearIds,
      positionIds,
      juryIds,
      institutionIds,
      articleIds,
      matterIds,
      disciplineIds,
    } = await request.validate(QuestionSubMatterValidator)

    if (disciplineIds) {
      const disciplineIdsArray = disciplineIds.split(',')

      const questions = await Question.query()
        .select('questions.*')
        .distinct('questions.id')
        .if(search, (builder) =>
          builder.where((builder) => builder.whereILike('title', `%${search}%`))
        )
        .if(mockId, (builder) =>
          builder.whereDoesntHave('mockExams', (builderMockExam) =>
            builderMockExam.where('mock_id', mockId!)
          )
        )
        .if(yearIds, (builder) =>
          builder.whereHas('filters', (filterQuery) => {
            filterQuery
              .whereIn('filters.id', (yearIds ?? '').split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'year'))
          })
        )
        .if(positionIds, (builder) =>
          builder.whereHas('filters', (filterQuery) => {
            filterQuery
              .whereIn('filters.id', (positionIds ?? '').split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'position'))
          })
        )
        .if(juryIds, (builder) =>
          builder.whereHas('filters', (filterQuery) => {
            filterQuery
              .whereIn('filters.id', (juryIds ?? '').split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'jury'))
          })
        )
        .if(institutionIds, (builder) =>
          builder.whereHas('filters', (filterQuery) => {
            filterQuery
              .whereIn('filters.id', (institutionIds ?? '').split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'institution'))
          })
        )
        .if(articleIds, (builder) =>
          builder.whereHas('filters', (filterQuery) => {
            filterQuery
              .whereIn('filters.id', (articleIds ?? '').split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'article'))
          })
        )
        .whereHas('subMatters', (subMatterQuery) => {
          subMatterQuery.whereHas('matter', (matterQuery) => {
            matterQuery.whereHas('discipline', (disciplineQuery) => {
              disciplineQuery.whereIn('disciplines.id', disciplineIdsArray)
            })
          })
        })
        .if(matterIds, (builder) =>
          builder.whereHas('subMatters', (subMatterQuery) => {
            subMatterQuery.whereHas('matter', (matterQuery) => {
              matterQuery.whereIn('matters.id', (matterIds ?? '').split(','))
            })
          })
        )
        .if(submatterIds, (builder) => {
          builder.whereHas('subMatters', (subMatterQuery) => {
            subMatterQuery.whereIn('sub_matters.id', (submatterIds ?? '').split(','))
          })
        })
        .preload('subMatters', (query) => {
          query
            .pivotColumns(['position'])
            .orderBy('position')
            .preload('matter', (matterQuery) => {
              matterQuery.preload('discipline')
            })
        })
        .orderBy('id', 'asc')
        .paginate(page ?? 1, limit ?? 100)

      return response.ok(questions)
    } else if (submatterIds) {
      const subMatterIdsArray = submatterIds.split(',')

      const questions = await Question.query()
        .select('questions.*', 'question_sub_matters.position as position')
        .orderBy('position')
        .if(search, (builder) =>
          builder.where((builder) => builder.whereILike('title', `%${search}%`))
        )
        .if(mockId, (builder) =>
          builder.whereDoesntHave('mockExams', (builderMockExam) =>
            builderMockExam.where('mock_id', mockId!)
          )
        )
        .if(yearIds, (builder) =>
          builder.whereHas('filters', (filterQuery) => {
            filterQuery
              .whereIn('filters.id', (yearIds ?? '').split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'year'))
          })
        )
        .if(positionIds, (builder) =>
          builder.whereHas('filters', (filterQuery) => {
            filterQuery
              .whereIn('filters.id', (positionIds ?? '').split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'position'))
          })
        )
        .if(juryIds, (builder) =>
          builder.whereHas('filters', (filterQuery) => {
            filterQuery
              .whereIn('filters.id', (juryIds ?? '').split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'jury'))
          })
        )
        .if(institutionIds, (builder) =>
          builder.whereHas('filters', (filterQuery) => {
            filterQuery
              .whereIn('filters.id', (institutionIds ?? '').split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'institution'))
          })
        )
        .if(articleIds, (builder) =>
          builder.whereHas('filters', (filterQuery) => {
            filterQuery
              .whereIn('filters.id', (articleIds ?? '').split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'article'))
          })
        )
        .if(matterIds, (builder) =>
          builder.whereHas('subMatters', (subMatterQuery) => {
            subMatterQuery.whereHas('matter', (matterQuery) => {
              matterQuery.whereIn('matters.id', (matterIds ?? '').split(','))
            })
          })
        )
        .if(disciplineIds, (builder) =>
          builder.whereHas('subMatters', (subMatterQuery) => {
            subMatterQuery.whereHas('matter', (matterQuery) => {
              matterQuery.whereHas('discipline', (disciplineQuery) => {
                disciplineQuery.whereIn('disciplines.id', (disciplineIds ?? '').split(','))
              })
            })
          })
        )
        .join('question_sub_matters', (builder) => {
          builder.on('question_sub_matters.question_id', 'questions.id')
        })
        .whereIn('question_sub_matters.sub_matter_id', subMatterIdsArray)
        .preload('subMatters', (query) => {
          query.pivotColumns(['position']).orderBy('position')
        })
        .orderBy('question_sub_matters.position')
        .paginate(page ?? 100, limit ?? 100)

      return response.ok(questions)
    } else {
      const questions = await Question.query()
        .select('questions.*')
        .distinct('questions.id')

        .if(search, (builder) => builder.whereILike('title', `%${search}%`))
        .if(mockId, (builder) =>
          builder.whereDoesntHave('mockExams', (builderMockExam) =>
            builderMockExam.where('mock_id', mockId!)
          )
        )
        .if(yearIds, (builder) =>
          builder.whereHas('filters', (filterQuery) =>
            filterQuery
              .whereIn('filters.id', yearIds!.split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'year'))
          )
        )
        .if(positionIds, (builder) =>
          builder.whereHas('filters', (filterQuery) =>
            filterQuery
              .whereIn('filters.id', positionIds!.split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'position'))
          )
        )
        .if(juryIds, (builder) =>
          builder.whereHas('filters', (filterQuery) =>
            filterQuery
              .whereIn('filters.id', juryIds!.split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'jury'))
          )
        )
        .if(institutionIds, (builder) =>
          builder.whereHas('filters', (filterQuery) =>
            filterQuery
              .whereIn('filters.id', institutionIds!.split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'institution'))
          )
        )
        .if(articleIds, (builder) =>
          builder.whereHas('filters', (filterQuery) =>
            filterQuery
              .whereIn('filters.id', articleIds!.split(','))
              .whereHas('type', (typeQuery) => typeQuery.where('name', 'article'))
          )
        )

        .if(matterIds, (builder) =>
          builder.whereHas('subMatters', (subMatterQuery) => {
            subMatterQuery.whereHas('matter', (matterQuery) => {
              matterQuery.whereIn('matters.id', matterIds!.split(','))
            })
          })
        )
        .preload('subMatters', (subMatterQuery) => {
          subMatterQuery
            .pivotColumns(['position'])
            .orderBy('position')
            .preload('matter', (matterQuery) => {
              matterQuery.preload('discipline')
            })
        })

        .orderBy('questions.id', 'asc')
        .paginate(page ?? 1, limit ?? 100)

      return response.ok(questions)
    }
  }
}
