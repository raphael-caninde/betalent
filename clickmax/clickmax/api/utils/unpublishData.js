export default function(scope) {
  return async function unpublishData({
    domains,
    funnels,
    pages,
    cloakers,
    transaction,
    deleteData,
  }) {
    if (domains.length > 0) {
      const domainDeletePromise = []
      for await (const domain of domains) {
        if (domain.origin === 'clickmax' && deleteData) {
          domainDeletePromise.push(new Promise((resolve, reject) => {
            scope.models.Domain.query(transaction)
              .where({
                id: domain.id,
              })
              .update({
                status: 'disconnected',
                deleted_at: new Date(),
              })
              .run()
              .then(resolve)
              .catch(reject)
          }))
        } else if (deleteData) {
          domainDeletePromise.push(new Promise((resolve, reject) => {
            scope.models.Domain.query(transaction)
              .where({
                id: domain.id,
              })
              .update({ project_id: null })
              .run()
              .then(resolve)
              .catch(reject)
          }))
        }
      }
      await Promise.all(domainDeletePromise)
    }

    const funnelUnpublish = []
    if (funnels.length > 0) {
      const funnelDeletePromise = []

      const funnelsIds = funnels
        .map(funnel => funnel.id)
      const domainIds = funnels
        .map(funnel => funnel.domainId)
        .filter(domainId => domainId !== null)

      const [allFunnelNodes, domains] = await Promise.all([
        scope.models.FunnelNode.findAllIn({ funnel_id: funnelsIds }),
        scope.models.Domain.findAllIn({
          id: domainIds,
        }),
      ])

      const pageIds = allFunnelNodes
        .map(funnelNode => funnelNode.pageId)
        .filter(pageId => pageId !== null)

      let allPages = []
      if (pageIds.length) {
        allPages = await scope.models.Page.query()
          .select('id', 'slug')
          .whereIn('id', pageIds)
          .fetchAll()
          .run()
      }

      for await (const funnel of funnels) {
        const domain = domains.find(domain => domain.id === funnel.domainId)

        const funnelNodes = allFunnelNodes.filter(funnelNode => funnelNode.funnelId === funnel.id)

        const pageIds = funnelNodes
          .map(funnelNode => funnelNode.pageId)
          .filter(pageId => pageId !== null)
        const pages = allPages.filter(page => pageIds.includes(page.id))

        funnelUnpublish.push({
          full: true,
          domainName: domain.name,
          funnelPath: funnel.path,
          pages,
        })

        if (deleteData) {
          funnelDeletePromise.push(new Promise((resolve, reject) => {
            scope.models.Funnel.query(transaction)
              .where('id', funnel.id)
              .update({ deleted_at: new Date() })
              .run()
              .then(resolve)
              .catch(reject)
          }))
        }
      }
      await Promise.all(funnelDeletePromise)
    }

    const cloakerUnpublish = []
    if (cloakers.length > 0) {
      const domainIds = cloakers
        .map(cloaker => cloaker.domainId)
        .filter(domainId => domainId !== null)

      const domains = await scope.models.Domain.findAllIn({
        id: domainIds,
      })

      const cloakerDeletePromise = []
      for await (const cloaker of cloakers) {
        const domain = domains.find(domain => domain.id === cloaker.domainId)

        cloakerUnpublish.push({
          domainName: domain.name,
          route: cloaker.route,
        })

        if (deleteData) {
          cloakerDeletePromise.push(new Promise((resolve, reject) => {
            scope.models.Cloaker.query(transaction)
              .where('id', cloaker.id)
              .update({ deleted_at: new Date() })
              .run()
              .then(resolve)
              .catch(reject)
          }))
        }
      }
      await Promise.all(cloakerDeletePromise)
    }

    const pageUnpublish = []
    if (pages.length > 0) {
      const domainIds = pages
        .map(page => page.domainId)
        .filter(domainId => domainId !== null)

      const domains = await scope.models.Domain.findAllIn({
        id: domainIds,
      })

      const pageDeletePromise = []
      for await (const page of pages) {
        const domain = domains.find(domain => domain.id === page.domainId)

        pageUnpublish.push({
          domainName: domain.name,
          pageSlug: page.projectId,
          pageId: page.id,
        })

        if (deleteData) {
          pageDeletePromise.push(new Promise((resolve, reject) => {
            scope.models.Page.query(transaction)
              .where('id', page.id)
              .update({ deleted_at: new Date() })
              .run()
              .then(resolve)
              .catch(reject)
          }))
        }
      }
      await Promise.all(pageDeletePromise)
    }

    for await (const funnel of funnelUnpublish) {
      await scope.invalidatePageServerCache({ domainName: funnel.domainName, funnelPath: funnel.funnelPath })
    }
    for await (const cloaker of cloakerUnpublish) {
      await scope.invalidatePageServerCache({ domainName: cloaker.domainName, pagePath: cloaker.route })
    }
    for await (const page of pageUnpublish) {
      await scope.invalidatePageServerCache({ pageId: page.pageId })
    }
  }
}
