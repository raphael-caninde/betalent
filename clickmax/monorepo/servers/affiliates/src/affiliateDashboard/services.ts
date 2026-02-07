import type { AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { AffiliationConfigService } from '../configs/services.js'

export class AffiliateDashboardService {
  constructor(
    private db: AffiliatesKyselyDb,
    private apiDb: ApiKyselyDb,
    private productsDb: ProductsKyselyDb,
    private affiliationConfigService: AffiliationConfigService,
  ) {}

  private async getFunnelsLinks(affiliateId: string, projectId: string) {
    const funnels = await this.apiDb
      .selectFrom('Funnels')
      .innerJoin('Domains', 'Domains.id', 'Funnels.domainId')
      .select([
        'Funnels.id',
        'Funnels.name as funnelName',
        'Funnels.path',
        'Domains.name as domainName',
      ])
      .where('Funnels.projectId', '=', projectId)
      .where('Funnels.deletedAt', 'is', null)
      .where('Domains.ownerId', '=', affiliateId)
      .execute()

    return funnels.map((funnel) => ({
      id: funnel.id,
      name: funnel.funnelName,
      link: `https://${funnel.domainName}/${funnel.path}`,
    }))
  }

  private async getProductsHashes(affiliateId: string, projectId: string) {
    const { config } = await this.affiliationConfigService.getConfigByProjectId(projectId)

    if (!config.offers.length) {
      return []
    }

    const [offerNames, hashes] = await Promise.all([
      this.productsDb
        .selectFrom('Offers')
        .select(['Offers.id', 'Offers.name', 'Offers.hash'])
        .where(
          'Offers.id',
          'in',
          config.offers.map((offer) => offer.offerId),
        )
        .execute(),
      this.db
        .selectFrom('Affiliations')
        .innerJoin('Offers', 'Offers.id', 'Affiliations.offerId')
        .select(['Offers.id', 'Affiliations.hash as affiliateHash'])
        .where('Affiliations.affiliateId', '=', affiliateId)
        .where(
          'Affiliations.offerId',
          'in',
          config.offers.map((offer) => offer.offerId),
        )
        .where('Affiliations.deletedAt', 'is', null)
        .where('Offers.deletedAt', 'is', null)
        .execute(),
    ])

    return hashes.map(({ id, affiliateHash }) => {
      const offer = offerNames.find((offer) => offer.id === id)
      return { id, name: offer?.name ?? '', offerHash: offer?.hash ?? '', affiliateHash }
    })
  }

  private async getOriginalProjectInfo(affiliateId: string, importProjectId: string) {
    const { isActive, ownerId, commission, isEditableProject } = await this.db
      .selectFrom('DuplicatedProjects')
      .innerJoin('Configs', 'Configs.id', 'DuplicatedProjects.configId')
      .innerJoin('Affiliations', 'Affiliations.offerId', 'Configs.mainOffer')
      .select([
        'Configs.isActive',
        'Configs.ownerId',
        'Configs.isEditableProject',
        'Affiliations.commission',
      ])
      .where('DuplicatedProjects.ownerId', '=', affiliateId)
      .where('DuplicatedProjects.id', '=', importProjectId)
      .where('DuplicatedProjects.deletedAt', 'is', null)
      .where('Affiliations.affiliateId', '=', affiliateId)
      .where('Affiliations.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    const { firstName, lastName } = await this.apiDb
      .selectFrom('Users')
      .select(['firstName', 'lastName'])
      .where('Users.id', '=', ownerId)
      .executeTakeFirstOrThrow()

    return {
      isActive,
      ownerName: `${firstName} ${lastName}`,
      commission,
      isEditableProject,
    }
  }

  async getImportedProjectInfo(affiliateId: string, projectId: string) {
    const [funnelsLinks, productsHashes, originalProjectInfo] = await Promise.all([
      this.getFunnelsLinks(affiliateId, projectId),
      this.getProductsHashes(affiliateId, projectId),
      this.getOriginalProjectInfo(affiliateId, projectId),
    ])

    return {
      funnelsLinks,
      productsHashes,
      originalProjectInfo,
    }
  }
}
