import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Class from 'App/Models/Class'
import Discipline from 'App/Models/Discipline'
import Filter from 'App/Models/Filter'
import Matter from 'App/Models/Matter'
import SubMatter from 'App/Models/SubMatter'

export default class QuestionStoreFiltersController {
  public async index({ response, request }: HttpContextContract) {
    const filter = request.input('filter')
    const idsString: String = request.input('dependencies')
    const idArray = idsString ? idsString.split(',') : []

    switch (filter) {
      case 'discipline':
        const disciplineList = await Discipline.query()
          .select('id', 'name', 'position')
          .orderBy('position')
        return response.ok({
          name: 'Disciplina',
          data: disciplineList.map((filter) => filter.serialize()),
        })
      case 'matter':
        const matterList = await Matter.query()
          .select('id', 'name', 'position', 'discipline_id')
          .whereIn('discipline_id', idArray)
          .orderByRaw(`FIELD(discipline_id,${idArray})`)
          .orderBy('position')
        return response.ok({
          name: 'Assunto',
          data: matterList.map((filter) => filter.serialize()),
        })
      case 'submatter':
        const subMatterList = await SubMatter.query()
          .select('id', 'name', 'position', 'matter_id')
          .whereIn('matter_id', idArray)
          .orderByRaw(`FIELD(matter_id,${idArray})`)
          .orderBy('position')
        return response.ok({
          name: 'Sub Assunto',
          data: subMatterList.map((filter) => filter.serialize()),
        })
      case 'class':
        const classes = await Class.query().select('id', 'name')
        return response.ok({
          name: 'Turmas',
          data: classes,
        })
      default:
        const subjectList = await Discipline.query().select('id', 'name').orderBy('name')

        const filters = await Filter.query()
          .select('id', 'name', 'type_id')
          .preload('type', (builder) => {
            builder.select('id', 'name')
          })

        return response.ok({
          years: filters.filter((filter) => filter.type.name === 'year'),
          disciplines: subjectList.map((filter) => filter.serialize()),
          roles: filters.filter((filter) => filter.type.name === 'position'),
          juries: filters.filter((filter) => filter.type.name === 'jury'),
          institutions: filters.filter((filter) => filter.type.name === 'institution'),
          articles: filters.filter((filter) => filter.type.name === 'articles'),
        })
    }
  }
}
