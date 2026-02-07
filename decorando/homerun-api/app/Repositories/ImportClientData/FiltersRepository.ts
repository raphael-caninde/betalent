import { QueryClientContract, TransactionClientContract } from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'

/* eslint-disable camelcase */
export const importClientFiltersData = async (
  legacyDatabase: QueryClientContract,
  database: TransactionClientContract,
  clientUUID: string,
  clientId: string,
  startedAt: string | null,
  finishedAt: string | null
) => {
  if (startedAt !== null && finishedAt !== null) {
    await database
      .from('client_filters')
      .where('client_id', clientUUID)
      .whereBetween('created_at', [startedAt, finishedAt])
      .delete()
  }

  try {
    const legacyClientFilters = await legacyDatabase
      .from('filtro')
      .select('*')
      .where('id_aluno', String(clientId))
      .exec()

    const [
      legacyYear,
      legacyJury,
      legacyPosition,
      legacyInstitution,
      legacyDiscipline,
      legacyMatter,
      legacySubMatter,
    ] = await Promise.all([
      legacyDatabase.from('ano').select('*').exec(),
      legacyDatabase.from('banca').select('*').exec(),
      legacyDatabase.from('cargo').select('*').exec(),
      legacyDatabase.from('instituicao').select('*').exec(),
      legacyDatabase.from('disciplina').select('*').exec(),
      legacyDatabase.from('assunto').select('*').exec(),
      legacyDatabase.from('sub_assunto').select('*').exec(),
    ])

    const yearFilters = await database
      .from('filters')
      .select('id', 'name')
      // .where('name', 'LIKE', '%ano%')
      .andWhere('type_id', 1)
      .exec()

    const positionFilters = await database
      .from('filters')
      .select('id', 'name')
      // .where('name', 'LIKE', '%cargo%')
      .andWhere('type_id', 2)
      .exec()

    const juryFilters = await database
      .from('filters')
      .select('id', 'name')
      // .where('name', 'LIKE', '%banca%')
      .andWhere('type_id', 3)
      .exec()

    const institutionFilters = await database
      .from('filters')
      .select('id', 'name')
      // .where('name', 'LIKE', '%instituicao%')
      .andWhere('type_id', 4)
      .exec()

    const disciplineFilters = await database.from('disciplines').select('id', 'name').exec()

    const matterFilters = await database.from('matters').select('id', 'name').exec()

    const subMatterFilters = await database.from('sub_matters').select('id', 'name').exec()

    type FilterIds = {
      discipline: Array<number>
      matter: Array<number>
      submatter: Array<number>
      year: Array<number>
      position: Array<number>
      jury: Array<number>
      institution: Array<number>
      article: never[]
    }

    const filtersArray: Array<{
      name: string
      client_id: string
      filter_ids: FilterIds
    }> = []

    const filterPromises = legacyClientFilters.map(async (legacyClientFilter) => {
      const filterIds: FilterIds = {
        discipline: [],
        matter: [],
        submatter: [],
        year: [],
        position: [],
        jury: [],
        institution: [],
        article: [],
      }

      if (legacyClientFilter.ano) {
        const legacyYearIds = legacyClientFilter.ano.split(',').map(Number)
        for (const legacyYearId of legacyYearIds) {
          const legacyYearValue = legacyYear.find((yearValue) => yearValue.id === legacyYearId)
          if (legacyYearValue) {
            const yearFilter = yearFilters.find(
              (filter) => filter.name.toLowerCase() === legacyYearValue.nome.toLowerCase()
            )
            if (yearFilter) {
              filterIds.year.push(yearFilter.id)
            }
          }
        }
      }

      if (legacyClientFilter.cargo) {
        const legacyPositionIds = legacyClientFilter.cargo.split(',').map(Number)
        for (const legacyPositionId of legacyPositionIds) {
          const legacyPositionValue = legacyPosition.find(
            (positionValue) => positionValue.id === legacyPositionId
          )
          if (legacyPositionValue) {
            const positionFilter = positionFilters.find(
              (filter) => filter.name.toLowerCase() === legacyPositionValue.nome.toLowerCase()
            )
            if (positionFilter) {
              filterIds.position.push(positionFilter.id)
            }
          }
        }
      }

      if (legacyClientFilter.banca) {
        const legacyJuryIds = legacyClientFilter.banca.split(',').map(Number)
        for (const legacyJuryId of legacyJuryIds) {
          const legacyJuryValue = legacyJury.find((juryValue) => juryValue.id === legacyJuryId)
          if (legacyJuryValue) {
            const juryFilter = juryFilters.find(
              (filter) => filter.name.toLowerCase() === legacyJuryValue.nome.toLowerCase()
            )
            if (juryFilter) {
              filterIds.jury.push(juryFilter.id)
            }
          }
        }
      }

      if (legacyClientFilter.instituicao) {
        const legacyInstitutionIds = legacyClientFilter.instituicao.split(',').map(Number)
        for (const legacyInstitutionId of legacyInstitutionIds) {
          const legacyInstitutionValue = legacyInstitution.find(
            (institutionValue) => institutionValue.id === legacyInstitutionId
          )
          if (legacyInstitutionValue) {
            const institutionFilter = institutionFilters.find(
              (filter) => filter.name.toLowerCase() === legacyInstitutionValue.nome.toLowerCase()
            )
            if (institutionFilter) {
              filterIds.institution.push(institutionFilter.id)
            }
          }
        }
      }

      if (legacyClientFilter.disciplina) {
        const legacyDisciplineIds = legacyClientFilter.disciplina.split(',').map(Number)
        for (const legacyDisciplineId of legacyDisciplineIds) {
          const legacyDisciplineValue = legacyDiscipline.find(
            (disciplineValue) => disciplineValue.id === legacyDisciplineId
          )
          if (legacyDisciplineValue) {
            const disciplineFilter = disciplineFilters.find(
              (filter) => filter.name.toLowerCase() === legacyDisciplineValue.nome.toLowerCase()
            )
            if (disciplineFilter) {
              filterIds.discipline.push(disciplineFilter.id)
            }
          }
        }
      }

      if (legacyClientFilter.assunto) {
        const legacyMatterIds = legacyClientFilter.assunto.split(',').map(Number)
        for (const legacyMatterId of legacyMatterIds) {
          const legacyMatterValue = legacyMatter.find(
            (matterValue) => matterValue.id === legacyMatterId
          )
          if (legacyMatterValue) {
            const matterFilter = matterFilters.find(
              (filter) => filter.name.toLowerCase() === legacyMatterValue.nome.toLowerCase()
            )
            if (matterFilter) {
              filterIds.matter.push(matterFilter.id)
            }
          }
        }
      }

      if (legacyClientFilter.subassunto) {
        const legacySubMatterIds = legacyClientFilter.subassunto.split(',').map(Number)
        for (const legacySubMatterId of legacySubMatterIds) {
          const legacySubMatterValue = legacySubMatter.find(
            (submatterValue) => submatterValue.id === legacySubMatterId
          )
          if (legacySubMatterValue) {
            const submatterFilter = subMatterFilters.find(
              (filter) => filter.name.toLowerCase() === legacySubMatterValue.nome.toLowerCase()
            )
            if (submatterFilter) {
              filterIds.submatter.push(submatterFilter.id)
            }
          }
        }
      }

      return {
        name: legacyClientFilter.nome,
        client_id: clientUUID,
        filter_ids: filterIds,
      }
    })

    const filterResults = await Promise.all(filterPromises)
    const validFilters = filterResults.filter(
      (
        filter
      ): filter is {
        name: string
        client_id: string
        filter_ids: FilterIds
      } => filter !== null
    )
    filtersArray.push(...validFilters)

    if (filtersArray.length > 0) {
      await database.insertQuery().table('client_filters').insert(filtersArray)
    }

    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_FILTERS_DATA',
      }
    )
  } catch (error) {
    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_FILTERS_DATA',
        exception: String(error),
        finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
      }
    )
    const customError = new CustomError('Failed to import client filters data', error)
    throw customError
  }
}
