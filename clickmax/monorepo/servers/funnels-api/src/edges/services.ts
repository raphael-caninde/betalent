import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import type { ListEdges } from './models.js'

export class EdgesService {
  constructor(private db: FunnelsKyselyDb) {}

  async getEdges(funnelId: string) {
    const edges = await this.db
      .selectFrom('Edges')
      .leftJoin('Nodes', 'Edges.fromNodeId', 'Nodes.id')
      .where('Nodes.funnelId', '=', funnelId)
      .where('Nodes.deletedAt', 'is', null)
      .where('Edges.deletedAt', 'is', null)
      .select([
        'Edges.id',
        'Edges.fromNodeId',
        'Edges.toNodeId',
        'Edges.type',
        'Edges.direction',
        'Edges.configs',
        'Edges.createdAt',
        'Edges.updatedAt',
        'Edges.deletedAt',
      ])
      .execute()

    return edges.map(({ direction, ...edge }) => {
      return {
        ...edge,
        ...(direction && { direction }),
      }
    }) satisfies ListEdges
  }

  async updateEdge(pageId: string) {
    const edges = await this.db
      .selectFrom('Edges')
      .leftJoin('Nodes', 'Edges.toNodeId', 'Nodes.id')
      .where('Nodes.pageId', '=', pageId)
      .where('Nodes.deletedAt', 'is', null)
      .where('Edges.deletedAt', 'is', null)
      .select(['Edges.id', 'Edges.configs'])
      .execute()

    if (edges.length) {
      await this.db.transaction().execute(async (trx) => {
        await Promise.all(
          edges.map((edge) =>
            trx
              .updateTable('Edges')
              .set({
                configs: {
                  ...edge.configs,
                  isCheckoutConnected: false,
                },
              })
              .where('id', '=', edge.id)
              .execute(),
          ),
        )
      })
    }

    return { ok: true }
  }
}
