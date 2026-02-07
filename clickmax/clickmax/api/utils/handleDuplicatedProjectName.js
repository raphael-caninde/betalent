export default function(scope) {
  return async function handleDuplicatedProjectName({ projectName, affiliateId }) {
    const projects = await scope.models.Project.query()
      .where('name', 'like', `${projectName}%`)
      .where({ owner_id: affiliateId })
      .fetchAll()
      .run()

    let duplicatedVersionNumber = 2
    for (const project of projects) {
      const numberMatch = project.name.replace(projectName, '').match(/^ \((?<number>\d+)\)/)
      if (numberMatch?.groups?.number) {
        const number = parseInt(numberMatch.groups.number)
        if (number >= duplicatedVersionNumber) {
          duplicatedVersionNumber = number + 1
        }
      }
    }

    return `${projectName} (${duplicatedVersionNumber})`
  }
}
