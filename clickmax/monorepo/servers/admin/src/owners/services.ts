import type { AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import type { ApiKyselyDb } from '@clickmax/models/api'
import {
  type BasicPaginateInputSchema,
  paginate,
  paginateToLimitOffset,
} from '@clickmax/models/base'
import type { Static } from '@sinclair/typebox'
import { calculateDifferenceInDays } from '../util/calculateDifferenceInDays.js'
import { getOldestDate } from '../util/getOldestDate.js'
import type { PaginationParams } from './models.js'

export class OwnersService {
  constructor(
    private apiDb: ApiKyselyDb,
    private affiliatesDb: AffiliatesKyselyDb,
  ) {}

  async listOwners(
    input: BasicPaginateInputSchema,
    order: Static<typeof PaginationParams.properties.order>,
    column: 'featuredAt' | 'firstName',
    searchTerm?: string,
  ) {
    const { limit, offset } = paginateToLimitOffset(input)

    const ownersWithApprovedProjects = await this.affiliatesDb
      .selectFrom('Configs')
      .select((eb) => [
        'Configs.status',
        'Configs.ownerId',
        'Configs.createdAt as requestDate',
        eb
          .selectFrom('ProjectAffiliations')
          .select((qb) =>
            qb.fn
              .count('ProjectAffiliations.affiliateId')
              .distinct()
              .filterWhereRef('ProjectAffiliations.ownerId', '=', 'Configs.ownerId')
              .filterWhere('ProjectAffiliations.ownerApprovalStatus', '=', 'approved')
              .filterWhere('ProjectAffiliations.deletedAt', 'is', null)
              .$castTo<number>()
              .as('numberOfAffiliatesByOwner'),
          )
          .as('numberOfAffiliatesByOwner'),
      ])
      .where('Configs.status', '=', 'approved')
      .execute()

    if (!ownersWithApprovedProjects.length) return paginate([], 0, input.perPage)

    const ownersApiData = await this.apiDb
      .selectFrom('Users')
      .select((eb) => [
        eb.fn.countAll().over().$castTo<number>().as('total'),
        'Users.id as ownerId',
        'Users.firstName',
        'Users.lastName',
        'Users.isFeatured',
        'Users.featuredAt',
        'Users.email',
      ])
      .$if(!!searchTerm, (eb) =>
        eb.where((qb) =>
          qb.or([
            qb(
              qb.fn('lower', [
                qb.fn('concat', [
                  'Users.firstName',
                  qb.cast(qb.val(' '), 'varchar'),
                  'Users.lastName',
                ]),
              ]),
              'like',
              `%${searchTerm!.toLowerCase()}%`,
            ),
            qb(qb.fn('lower', ['Users.email']), 'like', `%${searchTerm!.toLowerCase()}%`),
          ]),
        ),
      )
      .where(
        'Users.id',
        'in',
        ownersWithApprovedProjects.map((o) => o.ownerId),
      )
      .limit(limit)
      .offset(offset)
      .orderBy((a) => a.case().when('Users.isFeatured', '=', true).then(1).else(2).end())
      .orderBy(column, order)
      .execute()

    if (!ownersApiData.length) return paginate([], 0, input.perPage)

    return paginate(
      ownersApiData.map(({ ownerId, firstName, lastName, isFeatured, featuredAt, email }) => {
        const projectsByOwner = ownersWithApprovedProjects.filter((o) => o.ownerId === ownerId)
        const owner = {
          id: ownerId,
          name: `${firstName || ''} ${lastName || ''}`,
          email: `${email || ''}`,
          requestDate: getOldestDate(projectsByOwner.map((o) => o.requestDate)),
          status: projectsByOwner[0]?.status || 'approved',
          isFeatured: isFeatured || false,
          daysAsFeatured: featuredAt ? calculateDifferenceInDays(featuredAt, new Date()) : 0,
          numberOfAffiliates: projectsByOwner[0]?.numberOfAffiliatesByOwner || 0,
        }
        return owner
      }),
      ownersApiData[0]?.total || 0,
      input.perPage,
    )
  }

  async updateFeaturedOwnerStatus(ownerId: string, isFeatured: boolean) {
    const tagsByProjectId = await this.affiliatesDb
      .selectFrom('Configs')
      .select(['Configs.projectId', 'Configs.tags'])
      .where('Configs.ownerId', '=', ownerId)
      .execute()

    const tagsPromises = tagsByProjectId.map(async ({ projectId, tags }) => {
      const newTags = isFeatured
        ? [...(tags || []), 'PRODUTOR DESTAQUE']
        : (tags || []).filter((t) => t !== 'PRODUTOR DESTAQUE')

      await this.affiliatesDb
        .updateTable('Configs')
        .set({
          tags: newTags,
          updatedAt: new Date(),
        })
        .where('Configs.projectId', '=', projectId)
        .executeTakeFirst()
    })

    await Promise.all(tagsPromises)

    const updateResultApiDb = await this.apiDb
      .updateTable('Users')
      .set({ isFeatured, featuredAt: isFeatured ? new Date() : null, updatedAt: new Date() })
      .where('Users.id', '=', ownerId)
      .executeTakeFirst()

    return !!updateResultApiDb.numUpdatedRows
  }
}
