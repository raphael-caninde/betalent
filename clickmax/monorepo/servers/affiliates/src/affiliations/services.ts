import type { AffiliatesKyselyDb, AffiliationStatus } from '@clickmax/models/affiliates'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import { httpErrors } from '@fastify/sensible'
import type { FastifyBaseLogger } from 'fastify'
import type { UpdateResult } from 'kysely'
import { nanoid } from 'nanoid'
import { Env } from '../util/environment.js'
import type {
  CreateAffiliationsBody,
  CreateAffiliationsResponse,
  CreateClickmaxOutsiderAffiliationResponse,
  GetAffiliatedProductsResponse,
  GetAllAffiliationsResponse,
  MultipleUpdateCommissionBody,
  UpdateCommission,
} from './models.js'

const DEFAULT_OUTSIDER_COMMISSION = 50
export class AffiliationService {
  constructor(
    private db: AffiliatesKyselyDb,
    private paymentsDb: PaymentsKyselyDb,
    private productsDb: ProductsKyselyDb,
    private apiDb: ApiKyselyDb,
  ) {}

  /**
   * Splits an array into smaller arrays (chunks) of a specified size.
   * Useful for processing large datasets in manageable portions.
   * @param arr - The array to be split into chunks.
   * @param size - The maximum size of each chunk.
   * @returns An array of chunks, where each chunk is an array of elements.
   */
  private chunk<T>(arr: T[], size: number): T[][] {
    return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
      arr.slice(i * size, i * size + size),
    )
  }

  async getAffiliations(ownerId: string) {
    const affiliations: GetAllAffiliationsResponse = []
    const affiliationsDb = await this.db
      .selectFrom('Affiliations')
      .select(['id', 'email', 'commission', 'status', 'ownerId', 'offerId', 'affiliateId', 'hash'])
      .where('ownerId', '=', ownerId)
      .where('Affiliations.deletedAt', 'is', null)
      .execute()

    const offerIds = [...new Set(affiliationsDb.map((i) => i.offerId))]
    const emails = affiliationsDb.map((i) => i.email)
    const affiliateIds = affiliationsDb.map((i) => i.affiliateId)

    if (!offerIds.length || !emails.length) {
      return []
    }

    const userChunks = this.chunk(emails, 1000)
    const users = (
      await Promise.all(
        userChunks.map((emailChunk) =>
          this.apiDb
            .selectFrom('Users')
            .select(['firstName', 'lastName', 'email'])
            .where('email', 'in', emailChunk)
            .execute(),
        ),
      )
    ).flat()

    const offerChunks = this.chunk(offerIds, 1000)
    const offers = (
      await Promise.all(
        offerChunks.map((offerChunk) =>
          this.productsDb
            .selectFrom('Offers')
            .innerJoin('Products', 'Products.id', 'Offers.productId')
            .select(['Offers.hash', 'Offers.id', 'Products.name as productName'])
            .where('Offers.id', 'in', offerChunk)
            .execute(),
        ),
      )
    ).flat()

    const affiliateChunks = this.chunk(affiliateIds, 1000)
    const allSales = (
      await Promise.all(
        affiliateChunks.map((affiliateChunk) =>
          this.paymentsDb
            .selectFrom('AffiliateSplits')
            .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
            .leftJoin('Transactions', 'Transactions.id', 'AffiliateSplits.transactionId')
            .leftJoin('Subscriptions', 'Subscriptions.id', 'AffiliateSplits.subscriptionId')
            .leftJoin(
              'GatewayRecurrences',
              'GatewayRecurrences.id',
              'Subscriptions.gatewayRecurrenceId',
            )
            .leftJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
            .select([
              'AffiliateSplits.amount',
              'GatewaySellers.sellerId',
              'Transactions.offerId as transactionOfferId',
              'Recurrences.offerId as recurrenceOfferId',
            ])
            .where('GatewaySellers.sellerId', 'in', affiliateChunk)
            .where((eb) =>
              eb.or([
                eb.and([
                  eb('Transactions.offerId', 'in', offerIds),
                  eb('Transactions.status', '=', 'paid'),
                ]),
                eb.and([
                  eb('Recurrences.offerId', 'in', offerIds),
                  eb('Subscriptions.status', '=', 'active'),
                ]),
              ]),
            )
            .execute(),
        ),
      )
    ).flat()

    const usersMap = new Map(users.map((u) => [u.email, u]))
    const offersMap = new Map(offers.map((o) => [o.id, o]))

    for (const affiliation of affiliationsDb) {
      const user = usersMap.get(affiliation.email)
      const offer = offersMap.get(affiliation.offerId)

      if (!offer) {
        continue
      }

      const sales = allSales.filter(
        (i) =>
          i.sellerId === affiliation.affiliateId &&
          (i.transactionOfferId === affiliation.offerId ||
            i.recurrenceOfferId === affiliation.offerId),
      )

      affiliations.push({
        ...affiliation,
        firstName: user?.firstName,
        lastName: user?.lastName,
        productName: offer.productName,
        totalSales: sales.reduce((acc, curr) => acc + curr.amount, 0),
        offerHash: offer!.hash,
      })
    }
    return affiliations
  }

  async createAffiliations(ownerId: string, dto: CreateAffiliationsBody, isDuplication = false) {
    // Incluir 'blocked' posteriormente
    const { offerId } = dto
    const createdAffiliations: CreateAffiliationsResponse = []
    await this.db.transaction().execute(async (trx) => {
      for (const { commission, email } of dto.affiliationsPayload) {
        const affiliate = await trx
          .selectFrom('Affiliations')
          .select(['id', 'email', 'status'])
          .where('Affiliations.email', '=', email)
          .where('Affiliations.offerId', '=', offerId)
          .where('Affiliations.ownerId', '=', ownerId)
          .where('Affiliations.deletedAt', 'is', null)
          .executeTakeFirst()
        if (affiliate && isDuplication) {
          continue
        }
        let status: AffiliationStatus | null = null
        let affiliateId: string | null = null
        const hash = nanoid(10)

        const [user] = await this.apiDb
          .selectFrom('Users')
          .select(['id', 'email'])
          .where('email', '=', email)
          .execute()

        if (!user) {
          status = 'pending_registration'
        } else {
          const [seller] = await this.paymentsDb
            .selectFrom('Sellers')
            .selectAll()
            .where('id', '=', user.id)
            .execute()
          affiliateId = user.id
          status = seller ? 'active' : 'pending_seller'
        }

        if (affiliate) {
          const affiliation = await trx
            .updateTable('Affiliations')
            .set({
              commission,
              status,
              updatedAt: new Date(),
              affiliateId,
            })
            .returning(['id', 'email', 'commission', 'hash', 'status', 'affiliateId'])
            .where('Affiliations.email', '=', email)
            .where('Affiliations.offerId', '=', offerId)
            .where('Affiliations.ownerId', '=', ownerId)
            .executeTakeFirstOrThrow()
          createdAffiliations.push(affiliation)
          continue
        }
        const affiliation = await trx
          .insertInto('Affiliations')
          .values({
            email,
            commission,
            status,
            ownerId,
            offerId,
            affiliateId,
            hash,
          })
          .returning(['id', 'email', 'commission', 'hash', 'status', 'affiliateId'])
          .executeTakeFirstOrThrow()
        createdAffiliations.push(affiliation)
      }
    })

    return createdAffiliations
  }

  async updateCommission(affiliationId: string, dto: UpdateCommission) {
    const { commission } = dto
    const [updateResponse] = await this.db
      .updateTable('Affiliations')
      .set({ commission, updatedAt: new Date() })
      .where('id', '=', affiliationId)
      .execute()
    return !!updateResponse?.numUpdatedRows
  }

  async multipleUpdateCommission(ownerId: string, dto: MultipleUpdateCommissionBody) {
    const updatedAffiliations: { id: string }[] = []

    await this.db.transaction().execute(async (trx) => {
      const updatePromises = dto.map(({ affiliationId, commission }) =>
        trx
          .updateTable('Affiliations')
          .set({ commission, updatedAt: new Date() })
          .where('Affiliations.id', '=', affiliationId)
          .where('Affiliations.ownerId', '=', ownerId)
          .returning(['Affiliations.id'])
          .executeTakeFirstOrThrow(),
      )
      const updateResponses = await Promise.all(updatePromises)
      for (const updateResponse of updateResponses) {
        if (updateResponse) {
          updatedAffiliations.push(updateResponse)
        }
      }
    })

    return updatedAffiliations.length === dto.length
  }

  private async createAffiliationIfNotExists(
    ownerId: string,
    offerId: string,
    email: string,
    commission: number,
  ) {
    const [response] = await this.createAffiliations(ownerId, {
      offerId,
      affiliationsPayload: [{ commission, email }],
    })

    return response
      ? {
          affiliateId: response.affiliateId,
          status: response.status,
          commission: response.commission,
          hash: response.hash,
          offerId,
        }
      : null
  }

  private async handleNewAffiliations(offerIds: string[], email: string) {
    const result: {
      outsiderAffiliation?: CreateClickmaxOutsiderAffiliationResponse
    } = {}

    if (!offerIds.includes(Env.OUTSIDER_OFFER_ID)) {
      result.outsiderAffiliation = await this.createAffiliationIfNotExists(
        Env.CLICKMAX_OWNER_ID,
        Env.OUTSIDER_OFFER_ID,
        email,
        DEFAULT_OUTSIDER_COMMISSION,
      )
    }

    return result
  }

  async updateAffiliatedEmailByUserId(id: string, email: string) {
    await this.db
      .updateTable('Affiliations')
      .set({
        updatedAt: new Date(),
        email,
      })
      .where('affiliateId', '=', id)
      .executeTakeFirstOrThrow()
  }

  async getAffiliatedProducts(affiliateId: string, email: string, logger?: FastifyBaseLogger) {
    const affiliatedProducts: GetAffiliatedProductsResponse = []

    const affiliations = await this.db
      .selectFrom('Affiliations')
      .select(['status', 'commission', 'hash', 'offerId', 'affiliateId'])
      .where('affiliateId', '=', affiliateId)
      .where('Affiliations.deletedAt', 'is', null)
      .orderBy((a) =>
        a.case().when('Affiliations.offerId', '=', Env.OUTSIDER_OFFER_ID).then(1).else(2).end(),
      )
      .orderBy('Affiliations.createdAt', 'desc')
      .execute()

    const affiliationUpdates = await this.handleNewAffiliations(
      affiliations.map((i) => i.offerId),
      email,
    )

    if (affiliationUpdates.outsiderAffiliation) {
      affiliations.unshift(affiliationUpdates.outsiderAffiliation)
    }

    const products = await this.productsDb
      .selectFrom('Offers')
      .select([
        'Offers.name as productName',
        'Offers.id as offerId',
        'Offers.hash as offerHash',
        'Offers.status',
      ])
      .where(
        'Offers.id',
        'in',
        affiliations.map((i) => i.offerId),
      )
      .execute()

    for (const affiliation of affiliations) {
      const product = products.find((i) => i.offerId === affiliation.offerId)
      if (!product) {
        logger?.error(`Product not found for offerId ${affiliation.offerId}`)
        continue
      }
      const { productName, offerHash } = product

      const sales = await this.paymentsDb
        .selectFrom('AffiliateSplits')
        .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
        .leftJoin('Transactions', 'Transactions.id', 'AffiliateSplits.transactionId')
        .leftJoin('Subscriptions', 'Subscriptions.id', 'AffiliateSplits.subscriptionId')
        .leftJoin(
          'GatewayRecurrences',
          'GatewayRecurrences.id',
          'Subscriptions.gatewayRecurrenceId',
        )
        .leftJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
        .select(['AffiliateSplits.amount'])
        .where('GatewaySellers.sellerId', '=', affiliation.affiliateId)
        .where((eb) =>
          eb.or([
            eb.and([
              eb('Transactions.offerId', '=', affiliation.offerId),
              eb('Transactions.status', '=', 'paid'),
            ]),
            eb.and([
              eb('Recurrences.offerId', '=', affiliation.offerId),
              eb('Subscriptions.status', '=', 'active'),
            ]),
          ]),
        )
        .execute()

      // Filter out products that are not approved and have no sales
      if (product.status !== 'approved' && !sales.length) {
        continue
      }

      affiliatedProducts.push({
        productName,
        offerHash,
        status: affiliation.status,
        totalSales: sales.reduce((acc, curr) => acc + curr.amount, 0),
        commission: affiliation.commission,
        hash: affiliation.hash,
        originalOfferStatus: product.status,
      })
    }

    return affiliatedProducts
  }

  async registerAffiliation(affiliateId: string, hash: string, email: string) {
    const offer = await this.db
      .selectFrom('Offers')
      .select(['id', 'commission', 'ownerId'])
      .where('Offers.hash', '=', hash)
      .where('Offers.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    let status: AffiliationStatus | null = null

    const seller = await this.paymentsDb
      .selectFrom('Sellers')
      .select(['id'])
      .where('id', '=', affiliateId)
      .executeTakeFirst()
    status = seller ? 'active' : 'pending_seller'

    const response = await this.db
      .insertInto('Affiliations')
      .values({
        email,
        commission: offer.commission,
        status,
        ownerId: offer.ownerId,
        offerId: offer.id,
        affiliateId,
        hash,
      })
      .executeTakeFirstOrThrow()
    return !!response.numInsertedOrUpdatedRows
  }

  async updateStatus(affiliateId: string, status: AffiliationStatus) {
    await this.db
      .updateTable('Affiliations')
      .set({ status, updatedAt: new Date() })
      .where('affiliateId', '=', affiliateId)
      .execute()
  }

  async deleteAffiliation(affiliationId: string, ownerId: string) {
    const response = await this.db
      .updateTable('Affiliations')
      .set({ status: 'blocked', updatedAt: new Date() })
      .where('Affiliations.id', '=', affiliationId)
      .where('Affiliations.ownerId', '=', ownerId)
      .where('Affiliations.status', '!=', 'blocked')
      .executeTakeFirst()
    if (!response?.numUpdatedRows)
      throw httpErrors.notFound(`Affiliation with ID ${affiliationId} not found or already deleted`)
    return true
  }

  async deleteMultipleAffiliations(
    projectId: string,
    ownerId: string | null,
    affiliateId: string | null,
  ) {
    let sourceProjectId: string | null = null
    if (affiliateId) {
      const sourceProject = await this.db
        .selectFrom('DuplicatedProjects')
        .innerJoin('Configs', 'Configs.id', 'DuplicatedProjects.configId')
        .select(['Configs.projectId as id'])
        .where('DuplicatedProjects.id', '=', projectId)
        .where('DuplicatedProjects.deletedAt', 'is', null)
        .executeTakeFirstOrThrow()
      sourceProjectId = sourceProject.id
    }

    const offersInConfig = await this.db
      .selectFrom('Offers')
      .innerJoin('Configs', 'Configs.id', 'Offers.configId')
      .select(['Offers.id'])
      .where('Configs.projectId', '=', sourceProjectId || projectId)
      .where('Offers.deletedAt', 'is', null)
      .execute()

    let updateResult: UpdateResult | null = null

    if (offersInConfig.length) {
      updateResult = await this.db
        .updateTable('Affiliations')
        .set({ status: 'blocked', updatedAt: new Date(), deletedAt: new Date() })
        .$if(!!ownerId, (eb) => eb.where('Affiliations.ownerId', '=', ownerId))
        .$if(!!affiliateId, (eb) => eb.where('Affiliations.affiliateId', '=', affiliateId))
        .where(
          'Affiliations.offerId',
          'in',
          offersInConfig.map((i) => i.id),
        )
        .where('Affiliations.deletedAt', 'is', null)
        .executeTakeFirstOrThrow()
    }

    return updateResult ? !!updateResult.numUpdatedRows : true
  }
}
