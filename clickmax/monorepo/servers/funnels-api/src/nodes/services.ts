import type { ApiKyselyDb } from '@clickmax/models/api'
import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { GetNodeWithOffer, ListNodes } from './models.js'

export class NodesService {
  constructor(
    private db: FunnelsKyselyDb,
    private apiDb: ApiKyselyDb,
    private productsDb: ProductsKyselyDb,
  ) {}

  async getNodes(funnelId: string) {
    const nodes = await this.db
      .selectFrom('Nodes')
      .where('funnelId', '=', funnelId)
      .where('deletedAt', 'is', null)
      .select([
        'id',
        'funnelId',
        'parentNodeId',
        'conditionIds',
        'offerId',
        'pageId',
        'workflowId',
        'tagIds',
        'type',
        'handle',
        'position',
        'start',
        'isStartOffer',
        'isMainStartOffer',
        'isStartTraffic',
        'isMainStartTraffic',
        'createdAt',
        'updatedAt',
        'deletedAt',
      ])
      .execute()

    return nodes.map(({ handle, ...node }) => {
      return {
        ...node,
        ...(handle && { handle }),
      }
    }) satisfies ListNodes
  }

  async getPageNode(pageId: string) {
    const node = await this.db
      .selectFrom('Nodes')
      .where('pageId', '=', pageId)
      .where('deletedAt', 'is', null)
      .select([
        'Nodes.id',
        'Nodes.funnelId',
        'Nodes.parentNodeId',
        'Nodes.conditionIds',
        'Nodes.offerId',
        'Nodes.pageId',
        'Nodes.workflowId',
        'Nodes.tagIds',
        'Nodes.type',
        'Nodes.handle',
        'Nodes.position',
        'Nodes.start',
        'Nodes.isStartOffer',
        'Nodes.isMainStartOffer',
        'Nodes.isStartTraffic',
        'Nodes.isMainStartTraffic',
        'Nodes.createdAt',
        'Nodes.updatedAt',
        'Nodes.deletedAt',
      ])
      .executeTakeFirstOrThrow()

    const offer = await this.productsDb
      .selectFrom('Offers')
      .where('id', '=', node.offerId)
      .where('Offers.deletedAt', 'is', null)
      .select(['id', 'hash'])
      .executeTakeFirstOrThrow()

    return {
      ...node,
      offer: {
        id: offer.id,
        hash: offer.hash,
      },
    } satisfies GetNodeWithOffer
  }
  async getPagesAndNodes(payload: {
    ownerId: string
    projectSlug: string
    funnelId?: string
    type?: string
    template: boolean
    column: 'created_at' | 'name' | 'domain_name' | 'type'
    order: 'desc' | 'asc'
    page: number
    perPage: number
  }) {
    // Payload
    const { ownerId, projectSlug, funnelId, type, template, column, order, page, perPage } = payload

    // Column for orderBy
    const columnTypes = {
      created_at: 'Pages.createdAt' as const,
      name: 'Pages.name' as const,
      domain_name: 'Domains.name' as const,
      type: 'Pages.type' as const,
    }

    // Find projectId
    const { id: projectId } = await this.apiDb
      .selectFrom('Projects')
      .select('id')
      .where('Projects.slug', '=', projectSlug)
      .where('Projects.ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    // Build pages query
    let pagesQuery = this.apiDb
      .selectFrom('Pages')
      .leftJoin('Projects', 'Projects.id', 'Pages.projectId')
      .leftJoin('Domains', 'Domains.id', 'Pages.domainId')
      .select([
        'Pages.id',
        'Pages.domainId',
        'Pages.type',
        'Pages.editorVersion',
        'Pages.name',
        'Pages.description',
        'Pages.slug',
        'Projects.id as projectId',
        'Projects.slug as projectSlug',
        'Domains.name as domainName',
      ])
      .where('Pages.projectId', '=', projectId)
      .where('Pages.deletedAt', 'is', null)
      .orderBy(columnTypes[column], order)

    // Filter by type if provided
    if (type) {
      pagesQuery = pagesQuery.where('Pages.type', '=', type)
    }

    // Find nodes and funnels related to pages
    const pages = await pagesQuery.execute()
    const pagesWithAllNodes = await Promise.all(
      pages.map(async (page) => {
        let newNodeQuery = this.db
          .selectFrom('Nodes')
          .leftJoin('Funnels', 'Funnels.id', 'Nodes.funnelId')
          .select(['Nodes.id', 'Funnels.id as funnelId'])
          .where('Nodes.pageId', '=', page.id)
        let oldNodeQuery = this.apiDb
          .selectFrom('FunnelNodes')
          .leftJoin('Funnels', 'Funnels.id', 'FunnelNodes.funnelId')
          .select(['FunnelNodes.id', 'Funnels.name as funnelName'])
          .where('FunnelNodes.pageId', '=', page.id)
        // Filter by funnelId if provided
        if (funnelId) {
          newNodeQuery = newNodeQuery.where('Nodes.funnelId', '=', funnelId)
          oldNodeQuery = oldNodeQuery.where('FunnelNodes.funnelId', '=', funnelId)
        }
        const newNodeResponse = await newNodeQuery.executeTakeFirst()
        const oldNodeResponse = await oldNodeQuery.executeTakeFirst()
        let funnelName: string | null = null
        let node = ''

        if (oldNodeResponse || newNodeResponse) {
          funnelName = oldNodeResponse?.funnelName || funnelName
          if (newNodeResponse) {
            const response = await this.apiDb
              .selectFrom('Funnels')
              .select('name')
              .where('Funnels.id', '=', newNodeResponse.funnelId)
              .executeTakeFirst()
            funnelName = response?.name || funnelName
            node = newNodeResponse.id
          } else {
            node = oldNodeResponse!.id
          }
        }

        return {
          ...page,
          funnelName,
          node,
        }
      }),
    )

    // Pagination
    const startIndex = (page - 1) * perPage
    const endIndex = page * perPage
    const userResponse = pagesWithAllNodes.slice(startIndex, endIndex)
    const templatePages = pagesWithAllNodes.filter((page) => !page.node)
    const templateResponse = templatePages.slice(startIndex, endIndex)

    // Different response for template user
    return template
      ? { count: templatePages.length, data: templateResponse }
      : { count: pagesWithAllNodes.length, data: userResponse }
  }

  async updateOfferIdByPageId(pageId: string, offerId: string | null) {
    await this.db
      .updateTable('Nodes')
      .set({
        updatedAt: new Date(),
        offerId,
      })
      .where('pageId', '=', pageId)
      .where('deletedAt', 'is', null)
      .returning('id')
      .executeTakeFirstOrThrow()

    return { ok: true }
  }
}
