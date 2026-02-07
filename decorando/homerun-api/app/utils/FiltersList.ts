import Matter from 'App/Models/Matter'
import SubMatter from 'App/Models/SubMatter'

export async function matterList(idArray: Array<string>) {
  if (idArray.length === 0) {
    return Matter.query().select('id', 'name', 'position', 'discipline_id').orderBy('position')
  }
  return Matter.query()
    .select('id', 'name', 'position', 'discipline_id')
    .whereIn('discipline_id', idArray)
    .orderByRaw(`FIELD(discipline_id, ${idArray})`)
    .orderBy('position')
}

export async function subMatterList(idArray: Array<string>) {
  if (idArray.length === 0) {
    return SubMatter.query().select('id', 'name', 'position', 'matter_id').orderBy('position')
  }
  return SubMatter.query()
    .select('id', 'name', 'position', 'matter_id')
    .whereIn('matter_id', idArray)
    .orderByRaw(`FIELD(matter_id,${idArray})`)
    .orderBy('position')
}
