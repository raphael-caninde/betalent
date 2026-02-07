import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Filter from 'App/Models/Filter'
import Matter from 'App/Models/Matter'
import Discipline from 'App/Models/Discipline'
import SubMatter from 'App/Models/SubMatter'

export default class FiltersController {
  public async index({ response, request }: HttpContextContract) {
    const filter = request.input('filter') ?? request.param('filter')
    const idsString: String = request.input('dependencies')
    const idArray = idsString ? idsString.split(',') : []

    switch (filter) {
      case 'discipline': {
        const disciplineList = await Discipline.query()
          .select('id', 'name', 'position')
          .orderBy('position')
        return response.ok({
          name: 'Disciplina',
          data: disciplineList.map((filter) => filter.serialize()),
        })
      }
      case 'matter': {
        const matterList = await this.matterList(idArray)
        return response.ok({
          name: 'Assunto',
          data: matterList.map((filter) => filter.serialize()),
        })
      }
      case 'submatter':
        const subMatterList = await this.subMatterList(idArray)
        return response.ok({
          name: 'Sub Assunto',
          data: subMatterList.map((filter) => filter.serialize()),
        })
      default: {
        const subjectList = await Discipline.query().select('id', 'name').orderBy('name')

        const yearFilter = Filter.query()
          .select('id', 'name', 'type_id')
          .whereHas('type', (builder) => {
            builder.where('name', 'year')
          })
          .orderBy('name', 'desc')

        const positionFilter = Filter.query()
          .select('id', 'name', 'type_id')
          .whereHas('type', (builder) => {
            builder.where('name', 'position')
          })
          .orderBy('name')

        const juryFilter = Filter.query()
          .select('id', 'name', 'type_id')
          .whereHas('type', (builder) => {
            builder.where('name', 'jury')
          })
          .orderBy('name')

        const institutionFilter = Filter.query()
          .select('id', 'name', 'type_id')
          .whereHas('type', (builder) => {
            builder.where('name', 'institution')
          })
          .orderBy('name')

        const articlesFilter = Filter.query()
          .select('id', 'name', 'type_id')
          .whereHas('type', (builder) => {
            builder.where('name', 'article')
          })
          .orderBy('name')

        const [years, roles, juries, institutions, articles] = await Promise.all([
          yearFilter,
          positionFilter,
          juryFilter,
          institutionFilter,
          articlesFilter,
        ])

        return response.ok({
          years: years,
          disciplines: subjectList.map((filter) => filter.serialize()),
          roles: roles,
          juries: juries,
          institutions: institutions,
          articles: articles,
          status: [
            { id: 0, name: 'Todas' },
            { id: 1, name: 'Resolvidas' },
            { id: 2, name: 'Não Resolvidas' },
            { id: 3, name: 'Corretas' },
            { id: 4, name: 'Incorretas' },
          ],
        })
      }
    }
  }

  private matterList(idArray: Array<string>) {
    if (idArray.length === 0) {
      return Matter.query().select('id', 'name', 'position', 'discipline_id').orderBy('position')
    }
    return Matter.query()
      .select('id', 'name', 'position', 'discipline_id')
      .whereIn('discipline_id', idArray)
      .orderByRaw(`FIELD(discipline_id, ${idArray})`)
      .orderBy('position')
  }

  private subMatterList(idArray: Array<string>) {
    if (idArray.length === 0) {
      return SubMatter.query().select('id', 'name', 'position', 'matter_id').orderBy('position')
    }
    return SubMatter.query()
      .select('id', 'name', 'position', 'matter_id')
      .whereIn('matter_id', idArray)
      .orderByRaw(`FIELD(matter_id,${idArray})`)
      .orderBy('position')
  }
}
