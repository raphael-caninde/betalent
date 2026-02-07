import { randomUUID } from 'node:crypto'
export default function(scope) {
  // Auxiliary functions
  async function fetchFunnelData({ funnelId, funnelsURL, cookie }) {
    const headers = {
      'Content-Type': 'application/json',
    }
    if (cookie) headers.Cookie = cookie
    else headers[env.CLICKMAX_INTERNAL_HEADER] = env.CLICKMAX_INTERNAL_SECRET

    let response = {}
    const funnelV2Response = await fetch(`${funnelsURL}/funnels/${funnelId}${!cookie ? '/internal' : ''}`, {
      method: 'GET',
      headers,
    })
    const [sharedFunnel] = await scope.models.Funnel.query()
      .select(...scope.models.Funnel.columns)
      .where({ id: funnelId })
      .fetch()
      .run()

    if (funnelV2Response.ok) {
      const nodes = await fetchJson(`${funnelsURL}/funnels/nodes/${funnelId}${!cookie ? '/internal' : ''}`, headers)
      const edges = await fetchJson(`${funnelsURL}/funnels/edges/${funnelId}${!cookie ? '/internal' : ''}`, headers)
      response = { isFunnelV2: true, sharedFunnel, funnelNodes: nodes, funnelEdges: edges }
    } else {
      const funnelNodes = await scope.models.FunnelNode.findAll({ funnel_id: funnelId })
      const funnelEdges = funnelNodes.length ? await scope.FunnelEdge.findAllIn({ from_node_id: funnelNodes.map(node => node.id) }) : []
      response = { isFunnelV2: false, sharedFunnel, funnelNodes, funnelEdges }
    }
    return response
  }

  async function fetchJson(url, headers) {
    const response = await fetch(url, { method: 'GET', headers })
    return response.json()
  }

  async function getSourcePagesIds(funnelNodes) {
    const pages = await scope.models.Page.findAllIn({
      id: funnelNodes.map(funnelNode => funnelNode.pageId).filter(pageId => pageId !== null),
    })
    return pages.map(page => page.id)
  }

  // Main function
  return async function duplicateFunnelsForAffiliation({
    affiliateId,
    duplicatedProjectId,
    sourceFunnelsIds,
    duplicatedDomain,
    cookie,
    transaction,
    ownerId,
  }) {
    const funnelsURL = env.CLICKMAX_FUNNELS_API_URL
    const funnelDuplicatePromise = []
    const [{ firstName, lastName }] = await scope.models.User.query()
      .select('Users.first_name AS firstName', 'Users.last_name AS lastName')
      .where({ id: ownerId })
      .fetch()
      .run()
    const ownerFullName = `${firstName} ${lastName}`

    // Start loop by funnel
    for (const funnelId of sourceFunnelsIds) {
      const newFunnelId = randomUUID()
      const funnelData = await fetchFunnelData({
        funnelId,
        funnelsURL,
        cookie,
      })

      // Funnels promises
      const { sharedFunnel: { id, name, path, testMode, type, category } } = funnelData
      funnelDuplicatePromise.push(new Promise((resolve, reject) => {
        scope.models.Funnel.query(transaction)
          .returning(...scope.models.Funnel.columns)
          .insert({
            id: newFunnelId,
            project_id: duplicatedProjectId,
            domain_id: duplicatedDomain.id,
            original_id: id,
            name,
            path,
            test_mode: testMode,
            active: true,
            shared_info: {
              originalOwnerName: ownerFullName,
            },
            type: type || null,
            category: category || null,
          })
          .run()
          .then(resolve)
          .catch(reject)
      }))

      // Duplicate pages, nodes and edges
      const sourcePagesIds = await getSourcePagesIds(funnelData.funnelNodes)
      await scope.utils.duplicatePagesForAffiliation({
        affiliateId,
        sourcePagesIds,
        duplicatedProjectId,
        duplicatedDomain,
        cookie,
        transaction,
        isFunnelDuplication: true,
        sourceFunnelData: {
          ...funnelData,
          newFunnelId,
        },
        ownerFullName,
      })
    }
    // Run promises to store funnels data
    const duplicatedFunnels = (await Promise.all(funnelDuplicatePromise)).map(([funnel]) => funnel)
    return duplicatedFunnels
  }
}
