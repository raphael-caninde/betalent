import type { AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import type { ApiKyselyDb } from '@clickmax/models/api'
import {
  type BasicPaginateInputSchema,
  paginate,
  paginateToLimitOffset,
} from '@clickmax/models/base'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { OfferSchema } from '@clickmax/models/products'
import { httpErrors } from '@fastify/sensible'
import type { Static } from '@sinclair/typebox'
import type { FastifyBaseLogger } from 'fastify'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import type { AffiliationConfigService } from '../configs/services.js'
import type { AffiliatesDispatcher } from '../events/index.js'
import type { MarketplaceService } from '../marketplace/services.js'
import { definedInProd } from '../util/assert.js'
import { convertToTimestamp } from '../util/convertToTimestamp.js'
import { dateFormatter } from '../util/dateFormatter.js'
import { Env } from '../util/environment.js'
import type { FiltersSchema, PaginationParams, UpdateApprovalStatusBody } from './models.js'

export class ProjectAffiliationService {
  public affiliationConfigService!: AffiliationConfigService
  constructor(
    private db: AffiliatesKyselyDb,
    private apiDb: ApiKyselyDb,
    private paymentsDb: PaymentsKyselyDb,
    private marketplace: MarketplaceService,
    private dispatcher = definedInProd<AffiliatesDispatcher>('dispatcher'),
  ) {}

  async createProjectAffiliation(
    affiliateId: string,
    projectId: string,
    requestMessage: string | null,
    log: FastifyBaseLogger | null,
    cookie?: string,
  ) {
    const projectAffiliation = await this.db
      .selectFrom('ProjectAffiliations')
      .select(['id'])
      .where('ProjectAffiliations.affiliateId', '=', affiliateId)
      .where('ProjectAffiliations.projectId', '=', projectId)
      .where('ProjectAffiliations.deletedAt', 'is', null)
      .where('ProjectAffiliations.ownerApprovalStatus', 'in', ['pending', 'approved'])
      .executeTakeFirst()

    if (projectAffiliation)
      throw httpErrors.badRequest(
        'Pending/approved affiliation request already exists for this user',
      )

    const [
      { projectName, projectSlug },
      { firstName, lastName, email },
      { ownerId, configId, isManualApproval, hash },
    ] = await Promise.all([
      this.apiDb
        .selectFrom('Projects')
        .select(['Projects.name as projectName', 'Projects.slug as projectSlug'])
        .where('Projects.id', '=', projectId)
        .executeTakeFirstOrThrow(),

      this.apiDb
        .selectFrom('Users')
        .select(['Users.firstName', 'Users.lastName', 'Users.email'])
        .where('Users.id', '=', affiliateId)
        .executeTakeFirstOrThrow(),

      this.db
        .selectFrom('Configs')
        .select([
          'Configs.ownerId',
          'Configs.id as configId',
          'Configs.isManualApproval',
          'Configs.hash',
        ])
        .where('Configs.projectId', '=', projectId)
        .where('Configs.isActive', '=', true)
        .where('Configs.status', '=', 'approved')
        .where('Configs.deletedAt', 'is', null)
        .executeTakeFirstOrThrow(),
    ])

    if (ownerId === affiliateId) {
      throw httpErrors.badRequest('You cannot affiliate with your own project')
    }

    const affiliateName = `${firstName} ${lastName}`

    const insertResponse = await this.db
      .insertInto('ProjectAffiliations')
      .values({
        affiliateId,
        ownerId,
        projectId,
        configId,
        requestMessage,
        affiliateName,
        email,
        ownerApprovalStatus: isManualApproval ? 'pending' : 'approved',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    if (!isManualApproval && cookie) {
      try {
        await this.affiliationConfigService.duplicateByConfig(affiliateId, email, hash, log, cookie)
      } catch (error) {
        if (error instanceof Error && error.message.includes('Failed to duplicate project')) {
          await this.db
            .updateTable('ProjectAffiliations')
            .set({
              deletedAt: new Date(),
              updatedAt: new Date(),
              ownerApprovalStatus: 'refused',
              isSuspended: true,
            })
            .where('ProjectAffiliations.id', '=', insertResponse.id)
            .executeTakeFirst()
        }
        throw httpErrors.badRequest((error as Error).message)
      }
    }

    const {
      firstName: ownerFirstName,
      lastName: ownerLastName,
      email: ownerEmail,
    } = await this.apiDb
      .selectFrom('Users')
      .selectAll()
      .where('id', '=', ownerId)
      .executeTakeFirstOrThrow()

    const config = await this.db
      .selectFrom('Configs')
      .innerJoin('Offers', 'Offers.id', 'Configs.mainOffer')
      .select(['Configs.description', 'Offers.commission'])
      .where('Configs.id', '=', configId)
      .executeTakeFirst()

    if (isManualApproval && Env.CLICKMAX_ENV !== 'test') {
      void this.dispatcher?.dispatch(
        'hermes.send.template.email.v1',
        {
          to: ownerEmail,
          template: {
            // Affiliation request
            alias: 'cm-product-under-review-template-2',
            model: {
              name: `${ownerFirstName} ${ownerLastName}`,
              affiliateName,
              projectName,
              commission: config?.commission || 0,
              description: config?.description || '',
              email: ownerEmail,
              helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
              termsAndPolicies: Env.CLICKMAX_TERMS_AND_POLICIES,
            },
          },
        },
        {
          logger: log,
          mode: 'realtime',
        },
      )

      void this.dispatcher?.dispatch(
        'hermes.send.template.email.v1',
        {
          to: ownerEmail,
          template: {
            // Affiliation under review
            alias: 'cm-product-under-review-template-1',
            model: {
              name: affiliateName,
              projectName,
              firstTwoLettersProjectName: projectName.slice(0, 2),
              email,
              helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
              termsAndPolicies: Env.CLICKMAX_TERMS_AND_POLICIES,
            },
          },
        },
        {
          logger: log,
          mode: 'realtime',
        },
      )
    }

    return { ...insertResponse, projectName, projectSlug }
  }

  async updateApprovalStatus(
    ownerId: string,
    affiliateId: string,
    projectId: string,
    newStatus: Static<typeof UpdateApprovalStatusBody.properties.newStatus>,
    cookie: string,
    log: FastifyBaseLogger | null,
  ) {
    const { id, email, affiliateName, ownerApprovalStatus, hash } = await this.db
      .selectFrom('ProjectAffiliations')
      .innerJoin('Configs', 'Configs.projectId', 'ProjectAffiliations.projectId')
      .select([
        'ProjectAffiliations.id',
        'ProjectAffiliations.email',
        'ProjectAffiliations.affiliateName',
        'ProjectAffiliations.ownerApprovalStatus',
        'Configs.hash',
      ])
      .where('ProjectAffiliations.ownerId', '=', ownerId)
      .where('ProjectAffiliations.affiliateId', '=', affiliateId)
      .where('ProjectAffiliations.projectId', '=', projectId)
      .where('ProjectAffiliations.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    if (ownerApprovalStatus === newStatus)
      throw httpErrors.badRequest(`Approval status is already: ${newStatus}`)

    const response = await this.db
      .updateTable('ProjectAffiliations')
      .set({ ownerApprovalStatus: newStatus, updatedAt: new Date() })
      .where('ProjectAffiliations.id', '=', id)
      .executeTakeFirstOrThrow()

    if (newStatus === 'approved') {
      try {
        await this.affiliationConfigService!.duplicateByConfig(
          affiliateId,
          email as string,
          hash,
          log,
          cookie,
        )
      } catch (error) {
        throw httpErrors.badRequest((error as Error).message)
      }
    }

    const projectName = await this.apiDb
      .selectFrom('Projects')
      .select('name')
      .where('id', '=', projectId)
      .executeTakeFirstOrThrow()
      .then((project) => project.name)

    const emailType = {
      pending: 'cm-product-under-review-template-1',
      refused: 'cm-refused-product-template-2',
      approved: 'cm-product-approved-template-1',
    } as const

    if (Env.CLICKMAX_ENV !== 'test') {
      if (email) {
        const model = {
          projectName,
          email,
          firstTwoLettersProjectName: projectName.slice(0, 2),
          name: affiliateName || '',
          helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
          termsAndPolicies: Env.CLICKMAX_TERMS_AND_POLICIES,
        }

        void this.dispatcher?.dispatch(
          'hermes.send.template.email.v1',
          {
            to: email,
            template: {
              alias: emailType[newStatus],
              model,
            },
          },
          {
            logger: log,
            mode: 'realtime',
          },
        )
      }
    }

    return !!response.numUpdatedRows
  }

  async getPendingRequests(
    ownerId: string,
    order: Static<typeof PaginationParams.properties.order>,
    input: BasicPaginateInputSchema,
  ) {
    const { limit, offset } = paginateToLimitOffset(input)
    const pendingAffiliations = await this.db
      .selectFrom('ProjectAffiliations')
      .innerJoin('Configs', 'Configs.id', 'ProjectAffiliations.configId')
      .leftJoin('Offers', 'Offers.id', 'Configs.mainOffer')
      .select((eb) => [
        eb.fn.countAll().over().$castTo<number>().as('total'),
        'ProjectAffiliations.affiliateId',
        'ProjectAffiliations.affiliateName',
        'ProjectAffiliations.email',
        'Offers.commission',
        'ProjectAffiliations.createdAt',
        'ProjectAffiliations.requestMessage',
        'ProjectAffiliations.projectId',
      ])
      .where('ProjectAffiliations.ownerId', '=', ownerId)
      .where('ProjectAffiliations.ownerApprovalStatus', '=', 'pending')
      .where('ProjectAffiliations.deletedAt', 'is', null)
      .where('Configs.isActive', '=', true)
      .where('Offers.deletedAt', 'is', null)
      .orderBy('ProjectAffiliations.affiliateName', order)
      .limit(limit)
      .offset(offset)
      .execute()

    if (!pendingAffiliations.length)
      throw httpErrors.notFound('Could not find any pending project affiliation for this user')

    const projectsNames = await this.apiDb
      .selectFrom('Projects')
      .select(['id', 'name'])
      .where(
        'Projects.id',
        'in',
        pendingAffiliations.map((a) => a.projectId),
      )
      .execute()

    return paginate(
      pendingAffiliations.map(
        ({
          affiliateId,
          affiliateName,
          commission,
          createdAt,
          email,
          projectId,
          requestMessage,
        }) => {
          const projectName = projectsNames.find((p) => p.id === projectId)?.name
          return {
            projectId,
            projectName: projectName as string,
            affiliateId,
            affiliateName: affiliateName as string,
            email: email as string,
            commission,
            date: dateFormatter(createdAt),
            requestMessage,
          }
        },
      ),
      pendingAffiliations?.[0]?.total || 0,
      input.perPage,
    )
  }

  async getAffiliateSalesHistory(
    projectId: string,
    affiliateId: string,
    order: Static<typeof PaginationParams.properties.order>,
    input: BasicPaginateInputSchema,
    client?: string,
  ) {
    const { limit, offset } = paginateToLimitOffset(input)

    const {
      mainOffer,
      otherOffers,
      project: { name: projectName },
    } = await this.marketplace.getMarketplaceProject(projectId)

    const offers = mainOffer ? [mainOffer, ...otherOffers] : null

    if (!offers) {
      throw httpErrors.notFound('Could not find a valid offer')
    }

    const transactions = await this.paymentsDb
      .selectFrom('TransactionPosterioriSplits')
      .innerJoin('Transactions', 'Transactions.id', 'TransactionPosterioriSplits.transactionId')
      .innerJoin('AffiliateSplits', (eb) =>
        eb
          .onRef('AffiliateSplits.subscriptionId', '=', 'Transactions.subscriptionId')
          .onRef(
            'AffiliateSplits.gatewaySellerId',
            '=',
            'TransactionPosterioriSplits.gatewaySellerId',
          ),
      )
      .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Transactions.gatewayBuyerId')
      .innerJoin(
        'GatewaySellers',
        'GatewaySellers.id',
        'TransactionPosterioriSplits.gatewaySellerId',
      )
      .innerJoin('Buyers', 'Buyers.id', 'GatewayBuyers.buyerId')
      .innerJoin('Sellers', 'Sellers.id', 'GatewaySellers.sellerId')
      .leftJoin('Trackings', 'Trackings.id', 'Transactions.trackingId')
      .leftJoin('GatewayBuyerCards', 'GatewayBuyerCards.id', 'Transactions.gatewayBuyerCardId')
      .$if(!!client, (b) =>
        b.where((eb) =>
          eb.or([
            eb('Buyers.name', 'like', `%${client}%`),
            eb('Buyers.email', 'like', `%${client}%`),
          ]),
        ),
      )
      .where(
        'Transactions.offerId',
        'in',
        offers.map((offer) => offer.id),
      )
      .where('GatewaySellers.sellerId', '=', affiliateId)
      .select(({ fn }) => [
        fn.countAll().over().$castTo<number>().as('total'),
        'Transactions.id',
        'Transactions.createdAt',
        'Buyers.name as buyerName',
        'Buyers.email as buyerEmail',
        'Transactions.status',
        'Transactions.offerId',
        'Transactions.amount',
        'AffiliateSplits.amount as affiliateAmount',
        'Sellers.firstName as sellerFirstName',
        'Sellers.lastName as sellerLastName',
        'Trackings.utmSource',
        'Transactions.type',
        'GatewayBuyerCards.brand as cardBrand',
      ])
      .orderBy('Buyers.name', order)
      .limit(limit)
      .offset(offset)
      .execute()

    const transactionsPagination = paginate(
      transactions.map(
        ({
          createdAt,
          buyerName,
          buyerEmail,
          affiliateAmount,
          amount,
          offerId,
          status,
          utmSource,
          type,
          cardBrand,
        }) => {
          const offerName = offers.find((o) => o.id === offerId)?.name!
          return {
            date: dateFormatter(createdAt),
            buyerName,
            buyerEmail,
            status,
            offerName,
            utmSource,
            value: amount,
            netValue: amount - affiliateAmount,
            type,
            cardBrand: type === 'credit' ? cardBrand || null : null,
          }
        },
      ),
      transactions?.[0]?.total || 0,
      input.perPage,
    )
    const affiliateName =
      transactions[0]?.sellerFirstName && transactions[0]?.sellerLastName
        ? `${transactions[0]?.sellerFirstName} ${transactions[0]?.sellerLastName}`
        : await this.apiDb
            .selectFrom('Users')
            .select(['Users.firstName', 'Users.lastName'])
            .where('Users.id', '=', affiliateId)
            .executeTakeFirstOrThrow()
            .then(({ firstName, lastName }) => `${firstName} ${lastName}`)

    const response = {
      projectAffiliationInfo: {
        affiliateId,
        affiliateName,
        projectId,
        projectName,
        numberOfSales: transactions.map((t) => t.status === 'paid').length,
        totalSalesAmount: transactions.reduce(
          (acc, curr) => acc + (curr.status === 'paid' ? curr.amount : 0),
          0,
        ),
      },
      transactions: transactionsPagination,
    }

    return response
  }

  private async queryAffiliateSales(ownerId: string) {
    const projectIds = (
      await this.apiDb
        .selectFrom('Projects')
        .select(['Projects.id'])
        .where('Projects.ownerId', '=', ownerId)
        .where('Projects.isImported', '=', false)
        .where('Projects.active', '=', true)
        .where('Projects.deletedAt', 'is', null)
        .execute()
    ).map((project) => project.id)

    const projectsWithOffersPromises = projectIds.map(async (projectId) => {
      const projectData = await this.marketplace.getMarketplaceProject(projectId, true)
      return {
        projectId,
        projectName: projectData.project.name,
        offers: projectData.mainOffer
          ? [projectData.mainOffer, ...projectData.otherOffers!].filter((o) => !!o)
          : [],
      }
    })

    const projectsWithOffers = await Promise.all(projectsWithOffersPromises)

    const projectsWithOffersAndSales: {
      projectId: string
      projectName: string
      offers: {
        id: string
        name: string
        price: number
        commission: number
        hash: string
        type: Static<typeof OfferSchema.properties.type>
      }[]
      sales: {
        affiliateId: string
        salesAmountTotal: number
        commissionsPaidValue: number
        numberOfSales: number
      }[]
    }[] = []

    for (const { projectId, projectName, offers } of projectsWithOffers) {
      if (!offers.length) continue

      const sales = await this.paymentsDb
        .selectFrom('Transactions')
        .innerJoin('AffiliateSplits', (join) =>
          join.on((eb) =>
            eb.or([
              eb('Transactions.subscriptionId', '=', eb.ref('AffiliateSplits.subscriptionId')),
              eb('Transactions.id', '=', eb.ref('AffiliateSplits.transactionId')),
            ]),
          ),
        )
        .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
        .innerJoin('Sellers', 'Sellers.id', 'GatewaySellers.sellerId')
        .select((eb) => [
          'Sellers.id as affiliateId',
          eb.fn.count('AffiliateSplits.id').distinct().$castTo<number>().as('numberOfSales'),
          eb.fn.sum('Transactions.amount').$castTo<number>().as('salesAmountTotal'),
          eb.fn.sum('AffiliateSplits.amount').$castTo<number>().as('commissionsPaidValue'),
        ])
        .where((eb) =>
          eb(
            'Transactions.gatewaySellerId',
            '=',
            eb
              .selectFrom('GatewaySellers')
              .select('GatewaySellers.id')
              .where('GatewaySellers.sellerId', '=', ownerId),
          ),
        )
        .where((eb) =>
          eb.and([
            eb(
              'Transactions.offerId',
              'in',
              offers.map((o) => o.id),
            ),
            eb('Transactions.status', '=', 'paid'),
          ]),
        )
        .groupBy('Sellers.id')
        .execute()

      projectsWithOffersAndSales.push({
        projectId,
        projectName,
        offers,
        sales: sales.map((s) => ({
          ...s,
          commissionsPaidValue: Number(s.commissionsPaidValue) || 0,
          numberOfSales: Number(s.numberOfSales) || 0,
          salesAmountTotal: Number(s.salesAmountTotal) || 0,
        })),
      })
    }

    return projectsWithOffersAndSales
  }

  private async getProjectAffiliations(
    ownerId: string,
    projectsWithOffersAndSales: Awaited<ReturnType<typeof this.queryAffiliateSales>>,
    order: Static<typeof PaginationParams.properties.order>,
    input: BasicPaginateInputSchema,
    filters: Static<typeof FiltersSchema>,
  ) {
    const { initial: initialSalesAmount = 0, final: finalSalesAmount = Number.POSITIVE_INFINITY } =
      filters?.salesAmount || {}

    // Error if no project affiliations found or if no sales found and initialSalesAmount is set
    if (
      !projectsWithOffersAndSales.length ||
      (projectsWithOffersAndSales.every((p) => !p.sales.length) && initialSalesAmount > 0)
    ) {
      throw httpErrors.notFound(
        `Could not find any project affiliations for user with ID ${ownerId} with the given filters`,
      )
    }

    const { limit, offset } = paginateToLimitOffset(input)
    const { client = null, selectedProjects = null, affiliationDate = null } = filters || {}

    const projectAffiliatesMap = this.getProjectAffiliatesMap(
      projectsWithOffersAndSales,
      initialSalesAmount,
      finalSalesAmount,
      selectedProjects,
    )

    const filteredProjectAffiliations = await this.getFilteredProjectAffiliations(
      projectAffiliatesMap,
      projectsWithOffersAndSales,
    )

    const uniqueProjectsMap = new Map<
      string,
      { projectId: string; projectName: string; numberOfAffiliates: number }
    >()

    for (const pa of filteredProjectAffiliations) {
      if (!uniqueProjectsMap.has(pa.projectId)) {
        uniqueProjectsMap.set(pa.projectId, {
          projectId: pa.projectId,
          projectName: pa.projectName,
          numberOfAffiliates: pa.numberOfAffiliates,
        })
      }
    }

    const ownerProjects = Array.from(uniqueProjectsMap.values())

    const projectAffiliationsIds = filteredProjectAffiliations.map((pa) => pa.id)
    const projectAffiliations = await this.queryProjectAffiliations(
      ownerId,
      projectAffiliationsIds,
      client,
      selectedProjects,
      affiliationDate,
      limit,
      offset,
      order,
    )

    if (!projectAffiliations?.length) {
      throw httpErrors.notFound(
        `Could not find any project affiliations for user with ID ${ownerId} with the given filters`,
      )
    }

    return { projectAffiliations, ownerProjects }
  }

  private getProjectAffiliatesMap(
    projectsWithOffersAndSales: Awaited<ReturnType<typeof this.queryAffiliateSales>>,
    initialSalesAmount: number,
    finalSalesAmount: number,
    selectedProjects: string[] | null,
  ) {
    const projectAffiliatesMap = projectsWithOffersAndSales
      .filter(
        (p) =>
          (initialSalesAmount > 0 ? p.sales.length : true) &&
          (selectedProjects?.length ? selectedProjects.includes(p.projectId) : true),
      )
      .reduce(
        (acc, project) => {
          acc[project.projectId] = project.sales
            .map((sale) => {
              return sale.salesAmountTotal >= initialSalesAmount &&
                sale.salesAmountTotal <= finalSalesAmount
                ? sale.affiliateId
                : null
            })
            .filter((a) => a !== null)
          return acc
        },
        {} as Record<string, string[]>,
      )
    return projectAffiliatesMap
  }

  private async getFilteredProjectAffiliations(
    projectAffiliatesMap: Record<string, string[]>,
    projectsWithOffersAndSales: Awaited<ReturnType<typeof this.queryAffiliateSales>>,
  ) {
    const filteredProjectAffiliations: {
      id: string
      projectId: string
      projectName: string
      numberOfAffiliates: number
    }[] = []
    const filteredProjectAffiliationsPromises = []

    for (const [projectId, affiliateIds] of Object.entries(projectAffiliatesMap)) {
      if (
        projectsWithOffersAndSales.find((p) => p.projectId === projectId)?.sales.length &&
        !affiliateIds.length
      )
        continue
      filteredProjectAffiliationsPromises.push(
        this.db
          .selectFrom('ProjectAffiliations')
          .select(({ fn }) => [
            'ProjectAffiliations.id',
            'ProjectAffiliations.projectId',
            fn
              .countAll()
              .over()
              .filterWhere('ProjectAffiliations.projectId', '=', projectId)
              .$castTo<number>()
              .as('numberOfAffiliates'),
          ])
          .where('ProjectAffiliations.projectId', '=', projectId)
          .$if(!!affiliateIds.length, (eb) =>
            eb.where('ProjectAffiliations.affiliateId', 'in', affiliateIds),
          )
          .where('ProjectAffiliations.ownerApprovalStatus', '=', 'approved')
          .where('ProjectAffiliations.deletedAt', 'is', null)
          .groupBy(['ProjectAffiliations.id', 'ProjectAffiliations.projectId'])
          .execute()
          .then((pa) =>
            filteredProjectAffiliations.push(
              ...pa.map((a) => ({
                id: a.id,
                projectId: a.projectId,
                numberOfAffiliates: a.numberOfAffiliates,
                projectName: projectsWithOffersAndSales.find((p) => p.projectId === projectId)!
                  .projectName,
              })),
            ),
          ),
      )
    }

    await Promise.all(filteredProjectAffiliationsPromises)

    return filteredProjectAffiliations
  }

  private async queryProjectAffiliations(
    ownerId: string,
    projectAffiliationsIds: string[],
    client: string | null,
    selectedProjects: string[] | null,
    affiliationDate: { initial?: string; final?: string } | null,
    limit: number,
    offset: number,
    order: Static<typeof PaginationParams.properties.order>,
  ) {
    const projectAffiliations = await this.db
      .selectFrom('ProjectAffiliations')
      .innerJoin('Configs', 'Configs.id', 'ProjectAffiliations.configId')
      .select((eb) => [
        eb.fn.countAll().over().$castTo<number>().as('total'),
        'ProjectAffiliations.id',
        'ProjectAffiliations.affiliateId',
        'ProjectAffiliations.affiliateName',
        'ProjectAffiliations.email',
        'ProjectAffiliations.projectId',
        'ProjectAffiliations.ownerApprovalStatus',
        'ProjectAffiliations.isSuspended',
        'ProjectAffiliations.createdAt as affiliationDate',
        'Configs.isActive',
        'Configs.status as configStatus',
        'Configs.mainOffer',
        jsonArrayFrom(
          eb
            .selectFrom('Affiliations')
            .innerJoin('Offers', 'Offers.id', 'Affiliations.offerId')
            .select([
              'Affiliations.id as affiliationId',
              'Affiliations.offerId as offerId',
              'Affiliations.commission as affiliateCommission',
              'Affiliations.hash as affiliateHash',
            ])
            .whereRef('Affiliations.ownerId', '=', 'ProjectAffiliations.ownerId')
            .whereRef('Affiliations.affiliateId', '=', 'ProjectAffiliations.affiliateId')
            .whereRef('Offers.configId', '=', 'Configs.id')
            .where('Affiliations.deletedAt', 'is', null)
            .where('Offers.deletedAt', 'is', null),
        ).as('affiliations'),
        eb
          .selectFrom('ProjectAffiliations')
          .select((qb) =>
            qb.fn.count<number>('ProjectAffiliations.affiliateId').distinct().as('total'),
          )
          .where('ProjectAffiliations.ownerId', '=', ownerId)
          .where('ProjectAffiliations.ownerApprovalStatus', '=', 'approved')
          .where('ProjectAffiliations.deletedAt', 'is', null)
          .as('totalAffiliates'),
      ])
      .$if(!!client, (b) =>
        b.where((eb) =>
          eb.or([
            eb(
              eb.fn('lower', ['ProjectAffiliations.affiliateName']),
              'like',
              `%${client!.toLowerCase()}%`,
            ),
            eb(eb.fn('lower', ['ProjectAffiliations.email']), 'like', `%${client!.toLowerCase()}%`),
          ]),
        ),
      )
      .$if(!!selectedProjects?.length, (eb) =>
        eb.where('ProjectAffiliations.projectId', 'in', selectedProjects!),
      )
      .$if(!!affiliationDate?.initial, (eb) =>
        eb.where(
          'ProjectAffiliations.createdAt',
          '>=',
          convertToTimestamp(affiliationDate!.initial!),
        ),
      )
      .$if(!!affiliationDate?.final, (eb) =>
        eb.where(
          'ProjectAffiliations.createdAt',
          '<=',
          convertToTimestamp(affiliationDate!.final!, true),
        ),
      )
      .where('ProjectAffiliations.id', 'in', projectAffiliationsIds)
      .where('ProjectAffiliations.ownerApprovalStatus', '=', 'approved')
      .where('ProjectAffiliations.deletedAt', 'is', null)
      .where('Configs.deletedAt', 'is', null)
      .limit(limit)
      .offset(offset)
      .orderBy('ProjectAffiliations.affiliateName', order)
      .execute()

    this.db.fixInnerSnakeCase(projectAffiliations, 'affiliations')

    return projectAffiliations
  }

  async getPaginatedProjectAffiliations(
    ownerId: string,
    order: Static<typeof PaginationParams.properties.order>,
    input: BasicPaginateInputSchema,
    filters: Static<typeof FiltersSchema>,
  ) {
    const projectsWithOffersAndSales = await this.queryAffiliateSales(ownerId)

    if (!projectsWithOffersAndSales.length)
      throw httpErrors.notFound(
        `Could not find any project affiliations for user with ID ${ownerId} with the given filters`,
      )

    const { projectAffiliations, ownerProjects } = await this.getProjectAffiliations(
      ownerId,
      projectsWithOffersAndSales,
      order,
      input,
      filters,
    )

    const dashboardList = projectAffiliations.map((projectAffiliation) => {
      const { projectName, sales, offers } = projectsWithOffersAndSales.find(
        (p) => p.projectId === projectAffiliation.projectId,
      )!
      const affiliateSales = sales.find((s) => s.affiliateId === projectAffiliation.affiliateId)
      return {
        ...projectAffiliation,
        affiliateName: projectAffiliation.affiliateName || '',
        affiliationDate: projectAffiliation.affiliationDate,
        email: projectAffiliation.email || '',
        projectName,
        commissionsPaidValue: affiliateSales?.commissionsPaidValue || 0,
        status:
          projectAffiliation.isActive &&
          projectAffiliation.configStatus === 'approved' &&
          projectAffiliation.ownerApprovalStatus === 'approved' &&
          projectAffiliation.isSuspended === false,
        numberOfSales: affiliateSales?.numberOfSales || 0,
        salesAmount: affiliateSales?.salesAmountTotal || 0,
        offers: offers
          .map(({ id: offerId, name, price, hash: offerHash }) => {
            const offer = projectAffiliation.affiliations.find((a) => a.offerId === offerId)
            if (!offer) return null
            const { affiliateCommission, affiliationId, affiliateHash } = offer
            return {
              offerId,
              offerHash,
              name,
              price,
              affiliateCommission,
              affiliationId,
              affiliateHash,
            }
          })
          .filter((item) => item !== null),
      }
    })

    const allAffiliatesSalesAmount = projectsWithOffersAndSales.reduce(
      (acc, curr) => acc + curr.sales.reduce((a, c) => a + c.salesAmountTotal, 0),
      0,
    )

    const allAffiliatesCommissionsValue = projectsWithOffersAndSales.reduce(
      (acc, curr) => acc + curr.sales.reduce((a, c) => a + c.commissionsPaidValue, 0),
      0,
    )

    return {
      ownerProjects,
      globalAffiliationsInfo: {
        numberOfAffiliates: projectAffiliations?.[0]?.totalAffiliates || 0,
        salesAmount: allAffiliatesSalesAmount,
        commissionsPaidValue: allAffiliatesCommissionsValue,
      },
      projectAffiliations: paginate(dashboardList, dashboardList?.[0]?.total || 0, input.perPage),
    }
  }

  async deleteProjectAffiliation(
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

    const updateResult = await this.db
      .updateTable('ProjectAffiliations')
      .set({ ownerApprovalStatus: 'refused', deletedAt: new Date(), updatedAt: new Date() })
      .$if(!!ownerId, (eb) => eb.where('ProjectAffiliations.ownerId', '=', ownerId))
      .$if(!!affiliateId, (eb) => eb.where('ProjectAffiliations.affiliateId', '=', affiliateId))
      .where('ProjectAffiliations.projectId', '=', sourceProjectId || projectId)
      .executeTakeFirstOrThrow()

    return !!updateResult.numUpdatedRows
  }

  async deleteDuplicatedProject(
    projectId: string,
    ownerId: string | null,
    affiliateId: string | null,
  ) {
    let configId: string | null = null

    if (ownerId) {
      const config = await this.db
        .selectFrom('Configs')
        .select(['id'])
        .where('Configs.projectId', '=', projectId)
        .where('Configs.ownerId', '=', ownerId)
        .executeTakeFirstOrThrow()
      configId = config.id
    }

    if (!configId && !affiliateId) {
      throw httpErrors.badRequest('There are not duplicated projects for this project')
    }

    const updateResult = await this.db
      .updateTable('DuplicatedProjects')
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .$if(!!configId, (eb) => eb.where('DuplicatedProjects.configId', '=', configId!))
      .$if(!!affiliateId, (eb) =>
        eb
          .where('DuplicatedProjects.id', '=', projectId)
          .where('DuplicatedProjects.ownerId', '=', affiliateId),
      )
      .executeTakeFirstOrThrow()

    return !!updateResult.numUpdatedRows
  }

  async deleteAffiliatesProjects(projectId: string, ownerId: string, cookie: string) {
    const apiUrl = `${Env.CLICKMAX_PLATFORM_API_BASE_URL}`
    const affiliatesProjects = await this.db
      .selectFrom('DuplicatedProjects')
      .innerJoin('Configs', 'Configs.id', 'DuplicatedProjects.configId')
      .select([
        'DuplicatedProjects.id as affiliateProjectId',
        'DuplicatedProjects.ownerId as affiliateId',
      ])
      .where('Configs.projectId', '=', projectId)
      .where('Configs.ownerId', '=', ownerId)
      .where('DuplicatedProjects.deletedAt', 'is', null)
      .execute()

    let result: Response | null = null
    try {
      result = await fetch(`${apiUrl}/projects/destroy-affiliates`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookie,
        },
        body: JSON.stringify(affiliatesProjects),
      })
    } catch (error) {
      throw httpErrors.internalServerError(
        `Failed to delete affiliates projects: ${(error as Error).message}`,
      )
    }

    return result.ok
  }

  private async getProjectsWithNonAffiliatedOffers(
    affiliatedProjects: {
      sourceProjectId: string
      sourceProjectOwnerId: string
      affiliateProjectId: string
      affiliateEmail: string | null
      offersIncludedInProject: {
        offerId: string | null
      }[]
      offersAffiliated: {
        offerId: string | null
      }[]
    }[],
  ) {
    return await Promise.all(
      affiliatedProjects.map(async (project) => {
        const { offersIncludedInProject, offersAffiliated, affiliateEmail, ..._project } = project

        let email = affiliateEmail

        if (!affiliateEmail) {
          email = await this.apiDb
            .selectFrom('Projects')
            .innerJoin('Users', 'Users.id', 'Projects.ownerId')
            .select('Users.email')
            .where('Projects.id', '=', project.affiliateProjectId)
            .executeTakeFirstOrThrow()
            .then((p) => p.email)
        }
        const includedIds = offersIncludedInProject
          .filter((offer) => !!offer)
          .map((o) => o.offerId) as string[]
        const affiliatedIds = new Set(
          offersAffiliated.filter((offer) => !!offer).map((o) => o.offerId) as string[],
        )
        const nonAffiliated = includedIds.filter((id) => !affiliatedIds.has(id))

        return {
          ..._project,
          affiliateEmail: email as string,
          nonAffiliatedOffers: nonAffiliated,
        }
      }),
    )
  }

  async refreshProjectAffiliationsOffers(affiliateId: string, log: FastifyBaseLogger) {
    try {
      const affiliatedProjects = await this.db
        .selectFrom('ProjectAffiliations')
        .innerJoin(
          'DuplicatedProjects',
          'DuplicatedProjects.configId',
          'ProjectAffiliations.configId',
        )
        .innerJoin('Configs', 'Configs.id', 'ProjectAffiliations.configId')
        .leftJoin('Offers', 'Offers.configId', 'Configs.id')
        .select(({ eb }) => [
          'Configs.projectId as sourceProjectId',
          'Configs.ownerId as sourceProjectOwnerId',
          'DuplicatedProjects.id as affiliateProjectId',
          'ProjectAffiliations.email as affiliateEmail',
          jsonArrayFrom(
            eb
              .selectFrom('Offers')
              .select(['Offers.id as offerId'])
              .where('Offers.deletedAt', 'is', null)
              .whereRef('Configs.id', '=', 'Offers.configId'),
          ).as('offersIncludedInProject'),
          jsonArrayFrom(
            eb
              .selectFrom('Offers')
              .leftJoin('Affiliations', 'Affiliations.offerId', 'Offers.id')
              .select(['Offers.id as offerId'])
              .where('Offers.deletedAt', 'is', null)
              .where('Affiliations.deletedAt', 'is', null)
              .where('Affiliations.affiliateId', '=', affiliateId)
              .where('Affiliations.id', 'is not', null)
              .whereRef('Configs.id', '=', 'Offers.configId'),
          ).as('offersAffiliated'),
          eb
            .selectFrom('Affiliations')
            .select('email')
            .where('id', '=', affiliateId)
            .as('affiliateEmail'),
        ])
        .where('ProjectAffiliations.affiliateId', '=', affiliateId)
        .where('ProjectAffiliations.ownerApprovalStatus', '=', 'approved')
        .where('ProjectAffiliations.deletedAt', 'is', null)
        .where('ProjectAffiliations.isSuspended', '=', false)
        .where('DuplicatedProjects.ownerId', '=', affiliateId)
        .where('DuplicatedProjects.deletedAt', 'is', null)
        .where('Configs.isActive', '=', true)
        .where('Configs.deletedAt', 'is', null)
        .groupBy('DuplicatedProjects.id')
        .groupBy('Configs.projectId')
        .groupBy('Configs.id')
        .groupBy('ProjectAffiliations.email')
        .execute()

      this.db.fixInnerSnakeCase(affiliatedProjects, 'offersIncludedInProject')
      this.db.fixInnerSnakeCase(affiliatedProjects, 'offersAffiliated')

      // First time to process affiliations to be created
      const projectsWithNonAffiliatedOffers =
        await this.getProjectsWithNonAffiliatedOffers(affiliatedProjects)

      await Promise.all(
        projectsWithNonAffiliatedOffers.map(async (project) => {
          await this.affiliationConfigService.createAffiliations(
            project.sourceProjectOwnerId,
            project.sourceProjectId,
            project.affiliateEmail,
          )
        }),
      )
    } catch (error) {
      log.error(error, 'Error while refreshing project affiliations offers')
    }
  }
}
