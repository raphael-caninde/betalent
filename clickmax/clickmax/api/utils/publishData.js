import { pagePublishConfig } from '@clickmax/config'

export default function(scope) {
  return async function publishData({
    domain,
    funnels,
    pages,
    cloakers,
    transaction,
  }) {
    if (funnels.length > 0) {
      const funnelDomainIds = funnels
        .map(funnel => funnel.domainId)

      const funnelDomains = await scope.models.Domain.findAllIn({ id: funnelDomainIds })

      const funnelUpdatePromise = []
      for await (const funnel of funnels) {
        const funnelDomain = funnelDomains.find(funnelDomain => funnelDomain.id === funnel.domainId)

        funnelUpdatePromise.push(new Promise((resolve, reject) => {
          scope.models.Funnel.query(transaction)
            .where('id', funnel.id)
            .update({ domain_id: domain.id })
            .run()
            .then(resolve)
            .catch(reject)
        }))

        const oldFields = {
          name: funnel.name,
          description: funnel.description,
          path: funnel.path,
          funnelUrl: `${funnelDomain.name}/${funnel.path}`,
          type: funnel.type,
        }
        const newFields = {
          name: funnel.name,
          description: funnel.description,
          path: funnel.path,
          funnelUrl: `${domain.name}/${funnel.path}`,
          type: funnel.type,
        }

        if (!scope.lodash.isEqual(oldFields, newFields)) {
          scope.queues.webhook.add(
            'outgoingIngest',
            {
              ownerId: funnelDomain.ownerId,
              trigger: 'FUNNEL_EDITED',
              body: {
                oldFields,
                newFields,
              },
            },
            {
              attempts: 1,
            },
          )
        }
      }
      await Promise.all(funnelUpdatePromise)
    }

    if (cloakers.length > 0) {
      const cloakerUpdatePromise = []
      for await (const cloaker of cloakers) {
        cloakerUpdatePromise.push(new Promise((resolve, reject) => {
          scope.models.Cloaker.query(transaction)
            .where('id', cloaker.id)
            .update({ domain_id: domain.id })
            .run()
            .then(resolve)
            .catch(reject)
        }))
      }
      await Promise.all(cloakerUpdatePromise)
    }

    const pagePublish = []
    if (pages.length > 0) {
      const pageDomainIds = pages
        .map(page => page.domainId)

      const pageDomains = await scope.models.Domain.findAllIn({ id: pageDomainIds })

      const pageUpdatePromise = []
      for await (const page of pages) {
        const pageDomain = pageDomains.find(pageDomain => pageDomain.id === page.domainId)

        pagePublish.push({
          projectId: page.projectId,
          pageId: page.id,
          pageType: page.type,
          title: page.name,
          description: page.name,
          body: page.body,
          mainCss: page.mainCss,
          sectionCss: page.sectionCss,
          headScripts: page.configs?.scriptHead,
          bodyScripts: page.script,
          editorVersion: page.editorVersion,
          scriptPixel: page.configs?.scriptPixel,
          scriptGTM: page.configs?.scriptGTM,
        })

        pageUpdatePromise.push(new Promise((resolve, reject) => {
          scope.models.Page.query(transaction)
            .where('id', page.id)
            .update({ domain_id: domain.id })
            .run()
            .then(resolve)
            .catch(reject)
        }))

        const oldFields = {
          name: page.name,
          slug: page.slug,
          pageUrl: `${pageDomain.name}/${page.slug}`,
          type: page.type,
        }

        const newFields = {
          name: page.name,
          slug: page.slug,
          pageUrl: `${domain.name}/${page.slug}`,
          type: page.type,
        }

        if (!scope.lodash.isEqual(oldFields, newFields)) {
          scope.queues.webhook.add(
            'outgoingIngest',
            {
              ownerId: pageDomain.ownerId,
              trigger: 'PAGE_EDITED',
              body: {
                oldFields,
                newFields,
              },
            },
            {
              attempts: 1,
            },
          )
        }
      }
      await Promise.all(pageUpdatePromise)
    }

    for await (const page of pagePublish) {
      await scope.invalidatePageServerCache({ pageId: page.pageId })

      if (page.editorVersion === 'v2') {
        await scope.queues.page.add('publishV2', {
          pageId: page.id,
        },
        pagePublishConfig,
        )
      } else {
        await scope.queues.page.add('publish',
          page,
          pagePublishConfig,
        )
      }
    }
  }
}
