import type { ApiKyselyDb } from '@clickmax/models/api'
import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import type { GetPagesParams } from './models.js'

export class DrawersService {
  constructor(
    private readonly apiDb: ApiKyselyDb,
    private readonly funnelsDb: FunnelsKyselyDb,
  ) {}

  async getProjects(ownerId: string) {
    return await this.apiDb
      .selectFrom('Projects')
      .where('ownerId', '=', ownerId)
      .select(['id', 'name'])
      .execute()
  }

  async getFunnels(projectId: string) {
    return await this.apiDb
      .selectFrom('Funnels')
      .select(['id', 'name'])
      .where('projectId', '=', projectId)
      .where('deletedAt', 'is', null)
      .execute()
  }

  async getPages(params: GetPagesParams) {
    const pages = await this.funnelsDb
      .selectFrom('Nodes')
      .where('funnelId', '=', params.funnelId)
      .where('deletedAt', 'is', null)
      .select('pageId')
      .execute()

    if (!pages.length) {
      return []
    }

    return await this.apiDb
      .selectFrom('Pages')
      .select(['id', 'name', 'type'])
      .where(
        'id',
        'in',
        pages.map((p) => p.pageId),
      )
      .$if(!!params.type, (eb) => eb.where('type', '=', params.type!))
      .execute()
  }
}
