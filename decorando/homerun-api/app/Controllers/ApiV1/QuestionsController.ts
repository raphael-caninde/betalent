import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Filter from 'App/Models/Filter'
import FilterType from 'App/Models/FilterType'
import Question from 'App/Models/Question'
import {
  QuestionStoreValidator,
  QuestionUpdateValidator,
} from 'App/Validators/admins/QuestionValidator'
import { QuestionSubMatterValidator } from 'App/Validators/submatters/SubMatterValidator'
import ReorderQuestion from 'App/Jobs/ReorderQuestion/ReorderQuestion'
import { setNewQuestionSubMatter } from '../../Repositories/Admin/QuestionRepository'
import Bull from '@ioc:Rocketseat/Bull'

export default class QuestionsController {
  public async store({ auth, response, request }: HttpContextContract) {
    const userId = auth.user?.id

    const {
      submatterIds,
      yearIds,
      positionIds,
      juryIds,
      institutionIds,
      articleIds,
      title,
      description,
      explanation,
      isTrue,
    } = await request.validate(QuestionStoreValidator)

    const filters: Array<number> = [
      ...(yearIds || []),
      ...(positionIds || []),
      ...(juryIds || []),
      ...(institutionIds || []),
      ...(articleIds || []),
    ]

    const question = await Question.create({
      userId: userId,
      title: title,
      description: description,
      explanation: explanation,
      isTrue: isTrue,
    })

    const questionSubMatterInsertArray: Array<object> = await setNewQuestionSubMatter(submatterIds)

    questionSubMatterInsertArray.forEach((element) => {
      question.related('subMatters').attach({
        [element['subMatter']]: { position: element['position'] },
      })
    })

    const questionFilters = await Filter.query().whereIn('id', filters)

    await question.related('filters').createMany(questionFilters)

    return response.ok({ question })
  }
  public async index({ response, request }: HttpContextContract) {
    const { submatterId, search, mockId, page, limit } = await request.validate(
      QuestionSubMatterValidator
    )

    if (submatterId) {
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
        .join('question_sub_matters', (builder) => {
          builder
            .on('question_sub_matters.question_id', 'questions.id')
            .onVal('question_sub_matters.sub_matter_id', submatterId!)
        })
        .preload('subMatters', (query) => {
          query.pivotColumns(['position']).orderBy('position')
        })
        .where('question_sub_matters.sub_matter_id', submatterId!)
        .orderBy('question_sub_matters.position')

      return response.ok({ data: questions })
    }

    if (!submatterId && page) {
      const questions = await Question.query()
        .if(search, (builder) =>
          builder.where((builder) => builder.whereILike('title', `%${search}%`))
        )
        .orderBy('id', 'desc')
        .paginate(page, limit)
      return response.ok(questions)
    }
  }

  public async show({ response, request }: HttpContextContract) {
    const { id } = request.params()

    const filterTypes = await FilterType.all()
    const question = await Question.query()
      .preload('filters')
      .preload('subMatters', (builder) =>
        builder.preload('matter', (builder) => builder.preload('discipline'))
      )
      .where('id', id)
      .firstOrNotFound()

    const yearFilters = question.filters.filter((filter) =>
      filterTypes.find((type) => type.name === 'year' && type.id === filter.typeId)
    )
    const positionFilters = question.filters.filter((filter) =>
      filterTypes.find((type) => type.name === 'position' && type.id === filter.typeId)
    )
    const juryFilters = question.filters.filter((filter) =>
      filterTypes.find((type) => type.name === 'jury' && type.id === filter.typeId)
    )
    const institutionFilters = question.filters.filter((filter) =>
      filterTypes.find((type) => type.name === 'institution' && type.id === filter.typeId)
    )
    const articleFilters = question.filters.filter((filter) =>
      filterTypes.find((type) => type.name === 'article' && type.id === filter.typeId)
    )

    return response.ok({
      id: question.id,
      title: question.title,
      description: question.description,
      explanation: question.explanation,
      isTrue: question.isTrue,
      isAccepted: question.isAccepted,
      isFromClient: question.isFromClient,
      reasonRefused: question.reasonRefused,
      createdAt: question.createdAt,
      updatedAt: question.updatedAt,
      subMatters: question.subMatters,
      filters: {
        yearFilters,
        positionFilters,
        juryFilters,
        institutionFilters,
        articleFilters,
      },
    })
  }

  public async update({ response, request }: HttpContextContract) {
    const questionId = request.param('id')
    const {
      submatterIds,
      yearIds,
      positionIds,
      juryIds,
      institutionIds,
      articleIds,
      title,
      description,
      explanation,
      isTrue,
    } = await request.validate(QuestionUpdateValidator)

    const newFilters: Array<number> = [
      ...(yearIds || []),
      ...(positionIds || []),
      ...(juryIds || []),
      ...(institutionIds || []),
      ...(articleIds || []),
    ]

    const questionToUpdate = await Question.query()
      .where('id', questionId)
      .preload('subMatters', (query) => {
        query.pivotColumns(['position'])
      })
      .first()

    if (!questionToUpdate) {
      return response.abort({ message: 'question not found' })
    }

    const questionSubMatters = questionToUpdate['subMatters'].map((item) => {
      return item['id']
    })

    const subMatters = questionToUpdate['subMatters'].map((item) => {
      return { id: item['id'], position: item.$extras.pivot_position }
    })

    await questionToUpdate.merge({ title, description, explanation, isTrue: isTrue }).save()

    await questionToUpdate.related('filters').sync(newFilters)

    const subMatterToRemove = questionSubMatters.filter((x) => !submatterIds.includes(x))
    const subMatterToAdd = submatterIds.filter((x) => !questionSubMatters.includes(x))

    if (subMatterToAdd.length !== 0) {
      const questionSubMatterInsertArray: Array<object> = await setNewQuestionSubMatter(
        subMatterToAdd
      )
      questionSubMatterInsertArray.forEach((element) => {
        questionToUpdate.related('subMatters').attach({
          [element['subMatter']]: { position: element['position'] },
        })
      })
    }

    if (subMatterToRemove.length !== 0) {
      questionToUpdate.related('subMatters').detach(subMatterToRemove)

      subMatterToRemove.forEach(async (questionSubMatter) => {
        Bull.add(new ReorderQuestion().key, {
          submatterId: questionSubMatter,
          position: subMatters.find((i) => i.id === questionSubMatter)?.position,
        })
      })
    }

    return response.ok({
      question: questionToUpdate,
    })
  }

  public async destroy({ response, request }: HttpContextContract) {
    const questionId = request.param('id')

    const question = await Question.query()
      .where('id', questionId)
      .preload('subMatters', (query) => {
        query.pivotColumns(['position'])
      })
      .first()
    if (!question) {
      return response.abort({ message: 'question not found' })
    }

    const submatterIds = question.subMatters.map((item) => {
      return item['id']
    })

    const submatters = question.subMatters.map((item) => {
      return { id: item['id'], position: item.$extras.pivot_position }
    })

    question.related('subMatters').detach(submatterIds)

    submatters.forEach(async (questionSubMatter) => {
      Bull.add(new ReorderQuestion().key, {
        submatterId: questionSubMatter.id,
        position: questionSubMatter.position,
      })
    })

    await question.delete()

    return response.noContent()
  }
}
