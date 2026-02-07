export default function(scope) {
  return async function getFunnelNodesData({ nodes, minify }) {
    const pageIds = nodes.map(node => node.pageId)
    const pages = await scope.models.Page.findAllIn({ id: pageIds })
    const domainIds = pages.map(page => page.domainId)
    const domains = await scope.models.Domain.findAllIn({ id: domainIds })

    for await (const node of nodes) {
      const page = pages.find(page => page.id === node.pageId)
      const domain = domains.find(domain => domain.id === page.domainId)

      const image = await scope.utils.checkImage({
        url: `${page?.projectId}/${page?.id}/thumbnail.png`,
      })

      const pageData = {
        name: page?.name,
        slug: page?.slug,
        image,
      }

      if (!minify) {
        Object.assign(pageData, {
          id: page?.id,
          domain: domain?.name,
          type: page?.type,
          editorVersion: page?.editorVersion,
          views: 0,
        })
      }

      node.data = Object.assign(node.data, {
        page: pageData,
      })
    }
  }
}
