export default function(scope) {
  return async function destroyProject({
    project,
    projectSlug,
    userId,
    cookie,
    isAffiliateDeleteByOwner,
  }) {
    const [projectDomains, projectFunnels, projectPages, projectCloakers] =
    await Promise.all([
      scope.models.Domain.query()
        .where('project_id', project.id)
        .fetchAll()
        .run(),
      scope.models.Funnel.query()
        .select(
          ...scope.models.Funnel.columns,
          'Domains.name AS domainName',
        )
        .leftJoin(scope.models.Domain, 'id', 'domain_id')
        .where('project_id', project.id)
        .fetchAll()
        .run(),
      scope.models.Page.query()
        .select(
          'id',
          'name',
          'project_id',
          'domain_id',
          'slug',
          'type',
          'editor_version',
          'Domains.name AS domainName',
        )
        .leftJoin(scope.models.Domain, 'id', 'domain_id')
        .where('project_id', project.id)
        .fetchAll()
        .run(),
      scope.models.Cloaker.query()
        .where('project_id', project.id)
        .fetchAll()
        .run(),
    ])

    await scope.db.tx(async(transaction) => {
      await scope.utils.unpublishData({
        userId,
        domains: projectDomains,
        funnels: projectFunnels,
        pages: projectPages,
        cloakers: projectCloakers,
        transaction,
        deleteData: true,
      })

      await scope.models.Project.deleteBySlug({
        userId,
        slug: projectSlug,
        transaction,
      })
    })

    for (const funnel of projectFunnels) {
      scope.queues.webhook.add(
        'outgoingIngest',
        {
          ownerId: userId,
          trigger: 'FUNNEL_DELETED',
          body: {
            name: funnel.name,
            description: funnel.description,
            path: funnel.path,
            funnelUrl: `${funnel.domainName}/${funnel.path}`,
            type: funnel.type,
          },
        },
        {
          attempts: 1,
        },
      )
    }

    for (const page of projectPages) {
      scope.queues.webhook.add(
        'outgoingIngest',
        {
          ownerId: userId,
          trigger: 'PAGE_DELETED',
          body: {
            name: page.name,
            slug: page.slug,
            pageUrl: `${page.domainName}/${page.slug}`,
            type: page.type,
          },
        },
        {
          attempts: 1,
        },
      )
    }
    if (!isAffiliateDeleteByOwner) {
      const isImported = project.isImported
      try {
        const affiliatesURL = env.CLICKMAX_AFFILIATES_API_URL
        await fetch(`${affiliatesURL}/project-affiliation/${project.id}/${isImported ? 'affiliate' : 'owner'}`, {
          method: 'DELETE',
          headers: {
            Cookie: cookie,
          },
        })
      } catch (error) {
        console.error('An error occurred:', error)
        return { status: 500, error }
      }
    }

    scope.queues.webhook.add(
      'outgoingIngest',
      {
        ownerId: userId,
        trigger: 'PROJECT_DELETED',
        body: {
          name: project.name,
        },
      },
      {
        attempts: 1,
      },
    )

    return { status: 200, error: null }
  }
}
