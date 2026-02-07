import { randomUUID } from 'node:crypto'
import { pagePublishConfig } from '@clickmax/config'

export default function(scope) {
  return async function duplicatePagesForAffiliation({
    affiliateId,
    sourcePagesIds,
    duplicatedProjectId,
    duplicatedDomain,
    transaction,
    cookie,
    isFunnelDuplication,
    sourceFunnelData,
  }) {
    const uniqueSlugs = []
    const pageDuplicatePromise = []
    const pageDataToPublish = []
    const nodeDuplicateData = []
    const edgeDuplicateData = []
    const nodeIds = {}
    const funnelsURL = env.CLICKMAX_FUNNELS_API_URL
    const headers = {
      'Content-Type': 'application/json',
    }
    if (cookie) headers.Cookie = cookie
    else headers[env.CLICKMAX_INTERNAL_HEADER] = env.CLICKMAX_INTERNAL_SECRET

    // Used when isFunnelDuplication is true
    let isFunnelV2, sharedFunnel, funnelNodes, funnelEdges, newFunnelId
    if (isFunnelDuplication && sourceFunnelData) {
      ({ isFunnelV2, sharedFunnel, funnelNodes, funnelEdges, newFunnelId } = sourceFunnelData)
      for (const node of funnelNodes) nodeIds[node.id] = randomUUID()
    }

    // Start loop by page
    for await (const page of await scope.models.Page.findAllIn({
      id: sourcePagesIds,
    })) {
      let slug = await scope.utils.createUniqueSlug({
        name: page.name,
        projectId: duplicatedProjectId,
        domainId: duplicatedDomain.id,
      })

      while (uniqueSlugs.includes(slug)) {
        slug = await scope.utils.createUniqueSlug({
          name: page.name,
          projectId: duplicatedProjectId,
          domainId: duplicatedDomain.id,
          startWithSuffix: true,
        })
      }
      uniqueSlugs.push(slug)
      const newPageId = randomUUID()

      const newPageHtml = await scope.utils.migrateHTMLS3Links({
        body: page.body,
        projectId: duplicatedProjectId,
        pageId: newPageId,
      })

      pageDataToPublish.push(
        {
          domainName: duplicatedDomain.name,
          pageSlug: slug,
          projectId: duplicatedProjectId,
          pageId: newPageId,
          pageType: page.type,
          title: page.name,
          description: page.description,
          body: newPageHtml,
          mainCss: page.mainCss,
          sectionCss: page.sectionCss,
          headScripts: page.configs?.scriptHead,
          bodyScripts: page.script,
          editorVersion: page.editorVersion,
          scriptPixel: page.configs?.scriptPixel,
          scriptGTM: page.configs?.scriptGTM,
          templateId: page.id,
          templateProjectId: page.projectId,
        },
      )

      pageDuplicatePromise.push(new Promise((resolve, reject) => {
        scope.models.Page.query(transaction)
          .returning(...scope.models.Page.columns)
          .insert({
            id: newPageId,
            project_id: duplicatedProjectId,
            domain_id: duplicatedDomain.id,
            original_id: page.id,
            funnel_id: isFunnelDuplication ? newFunnelId : null,
            name: page.name,
            slug,
            type: page.type,
            body: newPageHtml,
            description: page.description,
            main_css: page.mainCss,
            section_css: page.sectionCss,
            seo_name: page.seoName,
            seo_description: page.seoDescription,
            configs: page.configs,
            editor_version: page.editorVersion,
            script: page.script,
          })
          .run()
          .then(resolve)
          .catch(reject)
      }))

      // Handle node attached to the page
      if (isFunnelDuplication) {
        let upsellCount = 0
        let downsellCount = 0
        const node = funnelNodes.find(funnelNode => funnelNode.pageId === page.id)

        if (isFunnelV2) {
          nodeDuplicateData.push({
            id: nodeIds[node.id],
            funnelId: newFunnelId,
            type: node.type,
            pageId: newPageId,
            parentNodeId: node.parentNodeId ? nodeIds[node.parentNodeId] : null,
            conditionIds: node.conditionIds ? node.conditionIds.map(conditionId => nodeIds[conditionId]) : [],
            offerId: affiliateId ? node.offerId : null,
            tagIds: node.tagIds,
            handle: node.handle,
            position: node.position,
            start: node.start,
          })
        } else {
          const parentNode = funnelEdges.find(edge => edge.toNodeId === node.id)
          const handle = funnelEdges.find(edge => edge.toNodeId === node.id)?.type || 'upsell'
          nodeDuplicateData.push({
            id: nodeIds[node.id],
            funnelId: newFunnelId,
            type: 'traffic',
            pageId: newPageId,
            parentNodeId: parentNode ? nodeIds[parentNode.fromNodeId] : null,
            conditionIds: [],
            offerId: null,
            tagIds: [],
            handle,
            position: {
              x: upsellCount * 560,
              y: upsellCount + 100 + downsellCount * 380,
            },
            start: node.id === sharedFunnel.startNodeId,
          })
          if (handle === 'upsell') {
            upsellCount += 1
            downsellCount = 0
          } else if (handle === 'downsell') {
            downsellCount += 1
          }
        }
      }
    }

    if (isFunnelDuplication) {
      // Handle edges attached to the node
      for await (const edge of funnelEdges) {
        let configs = edge.configs
        if (!isFunnelV2) {
          if (edge.type === 'upsell') {
            configs = {
              sourceHandle: 'right',
              targetHandle: 'left',
            }
          } else {
            const handle = funnelEdges.find(edge => edge.toNodeId === funnelNodes.find(node => node.id === edge.toNodeId).id)?.type || 'upsell'
            configs = handle === 'upsell'
              ? {
                  sourceHandle: 'right',
                  targetHandle: 'left',
                }
              : {
                  sourceHandle: 'bottom',
                  targetHandle: 'top',
                }
          }
        }
        edgeDuplicateData.push({
          id: randomUUID(),
          type: isFunnelV2 ? edge.type : 'traffic',
          configs,
          fromNodeId: nodeIds[edge.fromNodeId],
          toNodeId: nodeIds[edge.toNodeId],
          direction: isFunnelV2 ? edge.direction : edge.type,
        })
      }
    }

    // Nodes and edges queries
    if (isFunnelDuplication && nodeDuplicateData.length && edgeDuplicateData.length) {
      const body = {
        funnel: {
          id: newFunnelId,
          projectId: duplicatedProjectId,
        },
        nodes: nodeDuplicateData,
        edges: edgeDuplicateData,
      }
      if (!cookie) body.affiliateId = affiliateId
      const response = await fetch(
        `${funnelsURL}/funnels/duplicate${!cookie ? '/internal' : ''}`,
        {
          method: 'POST',
          body: JSON.stringify(body),
          headers,
        },
      )
      if (!response.ok) {
        try {
          const json = await response.json()
          console.log(json)
        } catch (error) {
          console.log(error)
        }
        throw new Error('BadRequestError')
      }
    }

    // Pages queries
    const duplicatedPages = (await Promise.all(pageDuplicatePromise)).map(([page]) => page)
    for await (const pageData of pageDataToPublish) {
      if (pageData.editorVersion === 'v2') {
        const url = env.CLICKMAX_EDITOR_API_URL
        const offerId = nodeDuplicateData.find(node => node.pageId === pageData.pageId)?.offerId || null
        const body = {
          templateId: pageData.templateId,
          templateProjectId: pageData.templateProjectId,
          templateType: pageData.pageType,
          templateNode: {
            offer: {
              id: offerId,
            },
          },
        }
        if (!cookie) body.affiliateId = affiliateId
        await fetch(`${url}/pages/${pageData.pageId}/duplicate${!cookie ? '/internal' : ''}`, {
          method: 'POST',
          body: JSON.stringify(body),
          headers,
        })
      } else {
        await scope.queues.page.add('publish', pageData, pagePublishConfig)
      }
      scope.queues.webhook.add(
        'outgoingIngest',
        {
          ownerId: affiliateId,
          trigger: 'PAGE_CREATED',
          body: {
            name: pageData.title,
            slug: pageData.pageSlug,
            pageUrl: `${pageData.domainName}/${pageData.pageSlug}`,
            type: pageData.pageType,
          },
        },
        {
          attempts: 1,
        },
      )
    }
    return duplicatedPages
  }
}
