export default function(scope) {
  return async function checkDuplicatedSlugs({ projectId, domainId, slug }) {
    const [
      duplicatedRouteCloaker,
      duplicatedSlugPage,
      duplicatedPathFunnel,
      duplicatedRouteProjectCloaker,
      duplicatedSlugProjectPage,
      duplicatedPathProjectFunnel,
    ] = await Promise.all([
      scope.models.Cloaker.query()
        .count()
        .where({
          route: slug,
          domain_id: domainId,
        })
        .fetch()
        .run(),
      scope.models.Page.query()
        .count()
        .where({
          slug,
          domain_id: domainId,
        })
        .fetch()
        .run(),
      scope.models.Funnel.query()
        .count()
        .where({
          path: slug,
          domain_id: domainId,
        })
        .fetch()
        .run(),
      scope.models.Cloaker.query()
        .count()
        .where({
          route: slug,
          project_id: projectId,
        })
        .fetch()
        .run(),
      scope.models.Page.query()
        .count()
        .where({
          slug,
          project_id: projectId,
        })
        .fetch()
        .run(),
      scope.models.Funnel.query()
        .count()
        .where({
          path: slug,
          project_id: projectId,
        })
        .fetch()
        .run(),
    ])

    const duplicatedSlugsByProject =
        duplicatedRouteProjectCloaker +
        duplicatedSlugProjectPage +
        duplicatedPathProjectFunnel

    const duplicatedSlugsByDomain =
        duplicatedPathFunnel +
        duplicatedSlugPage +
        duplicatedRouteCloaker

    return { duplicatedSlugsByProject, duplicatedSlugsByDomain }
  }
}
