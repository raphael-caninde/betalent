import Matter from 'App/Models/Matter'
import SubMatter from 'App/Models/SubMatter'

export const getSubMattersOrderedByMattersAndDisciplines = async (
  matters: Array<number>,
  disciplines: Array<number>
) => {
  let subMattersOrdered: Array<number> = []

  if (matters.length !== 0) {
    subMattersOrdered = await SubMatter.query()
      .knexQuery.pluck('id')
      .whereIn('matter_id', matters)
      .orderByRaw(`FIELD(matter_id,${matters})`)
      .orderBy('position')
  } else if (disciplines.length !== 0) {
    const mattersOrdered = await Matter.query()
      .knexQuery.pluck('id')
      .whereIn('discipline_id', disciplines)
      .orderByRaw(`FIELD(discipline_id,${disciplines})`)
      .orderBy('position')

    if (mattersOrdered.length !== 0) {
      subMattersOrdered = await SubMatter.query()
        .knexQuery.pluck('id')
        .whereIn('matter_id', mattersOrdered)
        .orderByRaw(`FIELD(matter_id,${mattersOrdered})`)
        .orderBy('position')
    } else {
      subMattersOrdered = []
    }
  }
  return subMattersOrdered
}
