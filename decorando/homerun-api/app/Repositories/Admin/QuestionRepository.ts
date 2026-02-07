import SubMatter from 'App/Models/SubMatter'

export const setNewQuestionSubMatter = async (subMatterToAdd: Array<number>) => {
  const questionSubMatterCreationArray: Array<object> = subMatterToAdd.map((subMatter) => {
    return {
      subMatter,
      position: 1,
    }
  })

  const subMatters = await SubMatter.query()
    .whereIn('id', subMatterToAdd)
    .preload('question', (query) => {
      query.pivotColumns(['position'])
    })

  const questionSubMatterUpdateArray: Array<object> = subMatters.map((item) => {
    return {
      subMatter: item['id'],
      position: item['question'].length + 1,
    }
  })

  const merge = (initial, updated, uniqueIndex) =>
    initial
      .filter((ini) => !updated.find((upd) => ini[uniqueIndex] === upd[uniqueIndex]))
      .concat(updated)

  const questionSubMatterInsertArray: Array<object> = merge(
    questionSubMatterCreationArray,
    questionSubMatterUpdateArray,
    'sub_matter_id'
  )

  return questionSubMatterInsertArray
}
