export default function(scope) {
  return async function duplicateCloakersForAffiliation({
    duplicatedProjectId,
    duplicatedDomain,
    sourceCloakersIds,
    duplicatedPages,
    transaction,
  }) {
    const duplicatedCloakers = []

    for (const cloakerId of sourceCloakersIds) {
      const [sourceCloaker] = await scope.models.Cloaker.query()
        .select(
          ...scope.models.Cloaker.columns,
        )
        .where({ id: cloakerId })
        .fetch()
        .run()

      const duplicatedNeutralPage = duplicatedPages.find(p => p.originalId === sourceCloaker.neutralPageId)
      const duplicatedAdPage = duplicatedPages.find(p => p.originalId === sourceCloaker.adPageId)

      const cloakers = await scope.models.Cloaker.query()
        .where('name', 'like', `${sourceCloaker.name}%`)
        .fetchAll()
        .run()

      let maxNumber = 2

      for (const item of cloakers) {
        const name = item.name.replace(sourceCloaker.name, '')
        const numberMatch = name.match(/\d+$/)
        if (numberMatch) {
          const number = parseInt(numberMatch[0])
          if (number > maxNumber) {
            maxNumber = number + 1
          }
        }
      }

      const [cloakerCopy] = await scope.models.Cloaker.create({
        domainId: duplicatedDomain.id,
        projectId: duplicatedProjectId,
        name: `${sourceCloaker.name} ${maxNumber}`,
        route: `${sourceCloaker.route}${maxNumber}`,
        active: sourceCloaker.active,
        filters: JSON.stringify(sourceCloaker.filters),
        neutralPageType: sourceCloaker.neutralPageType,
        neutralPageUrl: sourceCloaker.neutralPageUrl,
        neutralPageId: duplicatedNeutralPage.id || null,
        adPageType: sourceCloaker.adPageType,
        adPageUrl: sourceCloaker.adPageUrl,
        adPageId: duplicatedAdPage.id || null,
        options: JSON.stringify(sourceCloaker.options),
      }, transaction)
      duplicatedCloakers.push(cloakerCopy)
    }

    return duplicatedCloakers
  }
}
