import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import type { CreateFunnel } from './models.js'

export class FunnelsService {
  constructor(private db: FunnelsKyselyDb) {}

  async createFunnel(ownerId: string, dto: CreateFunnel) {
    const funnel = await this.db
      .insertInto('Funnels')
      .values({
        ...dto,
        ownerId,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    return funnel
  }

  async deleteFunnel(id: string) {
    await this.db
      .updateTable('Funnels')
      .set({
        deletedAt: new Date(),
      })
      .where('id', '=', id)
      .executeTakeFirstOrThrow()

    const nodes = await this.db
      .updateTable('Nodes')
      .set({
        deletedAt: new Date(),
      })
      .where('funnelId', '=', id)
      .returning('id')
      .execute()

    if (nodes.length === 0) {
      return { ok: true }
    }
    await this.db
      .updateTable('Edges')
      .set({
        deletedAt: new Date(),
      })
      .where(
        'fromNodeId',
        'in',
        nodes.map((node) => node.id),
      )
      .execute()

    return { ok: true }
  }
}
