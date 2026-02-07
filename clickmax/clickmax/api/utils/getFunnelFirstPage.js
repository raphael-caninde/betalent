export default function(scope) {
  return async function getFunnelFirstPage({ funnelId }) {
    const node = await scope.funnelsDb
      .selectFrom('Nodes')
      .where('Nodes.funnelId', '=', funnelId)
      .where('Nodes.start', '=', true)
      .select([
        'Nodes.pageId',
      ])
      .executeTakeFirst()

    if (!node) {
      return null
    }
    const [page] = await scope.models.Page.query()
      .where('Pages.id', '=', node.pageId)
      .select('id', 'funnel_id')
      .fetch()
      .run()

    return page
  }
}
