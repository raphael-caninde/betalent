import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Discipline from 'App/Models/Discipline'
import Filter from 'App/Models/Filter'
import { matterList, subMatterList } from 'App/utils/FiltersList'

export default class GeneralFiltersController {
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
        const matters = await matterList(idArray)
        return response.ok({
          name: 'Assunto',
          data: matters.map((filter) => filter.serialize()),
        })
      }
      case 'submatter':
        const submatters = await subMatterList(idArray)
        return response.ok({
          name: 'Sub Assunto',
          data: submatters.map((filter) => filter.serialize()),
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
}
