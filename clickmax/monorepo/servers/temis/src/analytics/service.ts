import { createInternalAuthHeaders } from '@clickmax/auth'
import type { ClickhouseKyselyDb } from '@clickmax/clickhouse'
import { type AnalyticsStructure2xx, createFunnelsApi } from '@clickmax/funnels-sdk'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import { httpErrors } from '@fastify/sensible'
import axios from 'axios'
import { addDays, differenceInDays, parse, subDays } from 'date-fns'
import type { FastifyBaseLogger } from 'fastify'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import { t } from 'try'
import { DateBuilder } from '../util/date.js'
import { Env } from '../util/environment.js'
import { percentage } from '../util/percentage.js'
import type {
  AnalyticsData,
  CalculatePeriodsResponse,
  CloakersPageResponse,
  DashboardPageResponse,
  EdgeData,
  FunnelDetailsResponse,
  FunnelsPageResponse,
  GetCloakersParams,
  GetFunnelAnalyticsParams,
  GetFunnelsParams,
  GetPagesParams,
  MultiplesData,
  PageData,
  PageSalesData,
  PagesPageResponse,
  Period,
  PeriodUnion,
  PostFunnelsResponse,
  ProcessedTransaction,
  SalesData,
  Subscription,
  Transaction,
  TransactionAmountsByTrackingIds,
} from './models.js'

export class AnalyticsService {
  private funnelsApi: ReturnType<typeof createFunnelsApi>

  constructor(
    private readonly clickhouseDb: ClickhouseKyselyDb,
    private readonly db: ClickmaxKyselyDb,
  ) {
    this.funnelsApi = createFunnelsApi(
      axios.create({
        baseURL: Env.CLICKMAX_FUNNELS_API_BASE_URL,
        validateStatus(s) {
          return s === 200
        },
      }),
    )
  }

  async getPagesAnalytics(params: GetPagesParams): Promise<PagesPageResponse> {
    const { projectSlug, ownerId, template } = params
    const lastMonth = new DateBuilder().backOneMonth().getDate()
    const project = await this.db
      .selectFrom('api.Projects')
      .where('slug', '=', projectSlug)
      .where('ownerId', '=', ownerId)
      .selectAll()
      .executeTakeFirstOrThrow()

    const projectId = project.id

    const analyticsQuery = this.clickhouseDb
      .selectFrom('PageViews')
      .where('projectId', '=', projectId)
      .select((eb) => [
        eb
          .fn<number>('countDistinct', ['PageViews.visitorId', 'PageViews.pageId'])
          .as('uniqueViews'),
        eb.fn<number>('count', ['PageViews.visitorId', 'PageViews.pageId']).as('totalViews'),
        eb
          .fn<number>('countDistinctIf', [
            eb.fn('tuple', ['PageViews.visitorId', 'PageViews.pageId']),
            eb('PageViews.createdAt', '>', lastMonth),
          ])
          .as('uniqueViewsLastMonth'),
        eb
          .fn<number>('countIf', [eb('PageViews.createdAt', '>', lastMonth)])
          .as('totalViewsLastMonth'),
      ])
      .executeTakeFirstOrThrow()

    const totalPagesQuery = this.db
      .selectFrom('api.Pages')
      .where('projectId', '=', projectId)
      .$if(!!template, (query) => query.where('funnelId', 'is', null))
      .select((eb) => [eb.fn.countAll().as('total')])
      .executeTakeFirstOrThrow()

    const [analyticsData, totalPages] = await Promise.all([analyticsQuery, totalPagesQuery])

    return {
      uniqueViews: analyticsData.uniqueViews,
      uniqueViewsLastMonth: analyticsData.uniqueViewsLastMonth,
      totalViews: analyticsData.totalViews,
      totalViewsLastMonth: analyticsData.totalViewsLastMonth,
      pages: Number(totalPages.total),
    }
  }

  async getCloakersAnalytics(params: GetCloakersParams): Promise<CloakersPageResponse> {
    const { projectSlug, ownerId } = params

    const project = await this.db
      .selectFrom('api.Projects')
      .where('slug', '=', projectSlug)
      .where('ownerId', '=', ownerId)
      .selectAll()
      .executeTakeFirstOrThrow()

    const projectId = project.id

    const analyticsData = await this.clickhouseDb
      .selectFrom('CloakerAccess')
      .where('projectId', '=', projectId)
      .select((eb) => [
        eb
          .fn<number>('countIfDistinct', [
            eb.fn('tuple', ['CloakerAccess.visitorId', 'CloakerAccess.cloakerId']),
            eb('CloakerAccess.allowed', '=', true),
          ])
          .as('cloakersAllowed'),
        eb
          .fn<number>('countIfDistinct', [
            eb.fn('tuple', ['CloakerAccess.visitorId', 'CloakerAccess.cloakerId']),
            eb('CloakerAccess.allowed', '=', false),
          ])
          .as('cloakersBlocked'),
      ])
      .executeTakeFirstOrThrow()

    return {
      cloakers: analyticsData.cloakersAllowed + analyticsData.cloakersBlocked,
      cloakersAllowed: analyticsData.cloakersAllowed,
      cloakersBlocked: analyticsData.cloakersBlocked,
    }
  }

  async getFunnelsAnalytics(params: GetFunnelsParams): Promise<FunnelsPageResponse> {
    const { projectSlug, ownerId } = params

    const project = await this.db
      .selectFrom('api.Projects')
      .where('slug', '=', projectSlug)
      .where('ownerId', '=', ownerId)
      .selectAll()
      .executeTakeFirstOrThrow()

    const projectId = project.id

    const funnels = await this.db
      .selectFrom('api.ViewAnalyticsAbsolutes')
      .where('projectId', '=', projectId)
      .where('funnelId', 'is not', null)
      .groupBy('funnelId')
      .select((eb) => [
        eb.fn.sum('sales').as('totalSales'),
        eb.fn.sum('revenue').as('totalRevenue'),
        eb.fn.sum('leads').as('totalRegisters'),
        eb.fn.sum('buyers').as('totalBuyers'),
      ])
      .execute()

    const pages = await this.db
      .selectFrom('api.Pages')
      .select('id')
      .where('projectId', '=', projectId)
      .where('funnelId', 'is not', null)
      .execute()

    const pageIds = pages.map(({ id }) => id) // '1', '2', '3'

    const analyticsData = await this.clickhouseDb
      .selectFrom('PageViews')
      .where('pageId', 'in', pageIds)
      .select((eb) => [
        eb
          .fn<number>('countDistinct', ['PageViews.visitorId', 'PageViews.pageId'])
          .as('uniqueViews'),
      ])
      .executeTakeFirstOrThrow()

    const revenue = funnels.reduce((acc, { totalRevenue }) => acc + Number(totalRevenue), 0)
    const buyers = funnels.reduce((acc, { totalBuyers }) => acc + Number(totalBuyers), 0)

    return {
      uniqueViews: analyticsData.uniqueViews,
      revenue,
      buyers,
      sales: funnels.reduce((acc, { totalSales }) => acc + Number(totalSales), 0),
      registers: funnels.reduce((acc, { totalRegisters }) => acc + Number(totalRegisters), 0),
      averageTicket: buyers > 0 ? revenue / buyers : 0,
    }
  }

  async getDashboardAnalytics(ownerId: string): Promise<DashboardPageResponse> {
    const analyticsData = await this.db
      .selectFrom('api.ViewAnalyticsAbsolutes')
      .where('ownerId', '=', ownerId)
      .select((eb) => [
        eb.fn.sum('salesLast30Days').as('sales30Days'),
        eb.fn.sum('revenueLast30Days').as('revenue30Days'),
        eb.fn.sum('salesLast60Days').as('sales60Days'),
        eb.fn.sum('revenueLast60Days').as('revenue60Days'),
      ])
      .groupBy('ownerId')
      .executeTakeFirstOrThrow()

    return {
      sales: Number(analyticsData.sales30Days),
      revenue: Number(analyticsData.revenue30Days),
      salesPercentage: percentage(
        Number(analyticsData.sales30Days),
        Number(analyticsData.sales60Days),
      ),
      revenuePercentage: percentage(
        Number(analyticsData.revenue30Days),
        Number(analyticsData.revenue60Days),
      ),
    }
  }

  async analyzeFunnelPerformance(
    params: GetFunnelAnalyticsParams,
    ownerId: string,
    log: FastifyBaseLogger | null,
  ): Promise<PostFunnelsResponse> {
    const { sellerId, funnelId, period, areFeesApplied } = params
    let { nodes, edges } = params

    const { currentPeriod, previousPeriod } = this.calculatePeriods(period)

    const nodeInfos: Record<string, 'leads' | 'sales'> = {
      Captura: 'leads',
      Presell: 'sales',
      Upsell: 'sales',
      Downsell: 'sales',
      Vendas: 'sales',
    }

    let pages: PageData[] = []
    if (!nodes?.length || !edges?.length) {
      const res = await this.fetchFunnelData(funnelId, ownerId, log)
      nodes = res.nodes
      /// TODO: Esse cast mostra um erro de tipagem onde a API retorna campos opcionais que aqui não são!
      edges = res.edges as EdgeData[]
      pages = res.pages
    } else {
      const data = await this.db
        .selectFrom('api.Pages')
        .leftJoin('api.FunnelNodes', 'api.Pages.id', 'api.FunnelNodes.pageId')
        .select(['id', 'type'])
        .select('api.FunnelNodes.id as funnelNodeId')
        .where('api.FunnelNodes.funnelId', '=', funnelId)
        .execute()

      pages = data.map(({ id, type, funnelNodeId }) => ({
        id: id ?? undefined,
        type: type ?? undefined,
        funnelNodeId: funnelNodeId ?? undefined,
      }))
    }

    const { pageIds, pageLeadsIds, nodePage } = pages.reduce(
      (acc, page) => {
        acc.pageIds.push(page.id!)
        const type = nodeInfos[page.type!]
        if (type === 'sales') {
          acc.pageSalesIds.push(page.id!)
        } else if (type === 'leads') {
          acc.pageLeadsIds.push(page.id!)
        }
        acc.nodePage[page.funnelNodeId!] = page.id!
        return acc
      },
      {
        pageIds: [] as string[],
        pageSalesIds: [] as string[],
        pageLeadsIds: [] as string[],
        nodePage: {} as Record<string, string>,
      },
    )

    const [salesCurrentPeriod, salesLastPeriod] = await Promise.all([
      this.getSalesCountByPage(pageIds, currentPeriod, areFeesApplied, sellerId),
      this.getSalesCountByPage(pageIds, previousPeriod, areFeesApplied, sellerId),
    ])

    const pageTrackingsQuery = {
      salesCurrentPeriod,
      salesLastPeriod,
    }

    const pageLeadsQuery = this.db
      .selectFrom('api.Leads')
      .select(['pageId', 'createdAt'])
      .select((eb) => [eb.fn.countAll().as('total')])
      .where('createdAt', '>', currentPeriod.startDate)
      .$if(!!pageLeadsIds.length, (eb) => eb.where('pageId', 'in', pageLeadsIds))
      .groupBy('pageId')
      .execute()

    const edgesWithPageIds = edges.map((edge) => ({
      ...edge,
      sourcePageId: nodePage[edge.source],
      targetPageId: nodePage[edge.target],
    }))

    const analyticsData = await this.fetchAnalyticsData(
      edgesWithPageIds,
      pageIds,
      sellerId,
      currentPeriod.startDate,
      log,
    )

    const funnelsFetch = this.funnelDetails({
      pageIds,
      currentDate: currentPeriod.startDate,
      lastDate: previousPeriod.startDate,
      sellerId,
    })

    const [absolutes, { absolutes: absoluteViews, multiples }, pageSales, pageLeads] =
      await Promise.all([
        this.fetchLeadsCount(pageIds, currentPeriod, previousPeriod),
        funnelsFetch,
        pageTrackingsQuery,
        pageLeadsQuery,
      ])
    const funnelNodes = this.calculateFunnelNodes(pages, multiples)

    const castedPageLeads = pageLeads.map(({ pageId, total }) => ({
      pageId: pageId ?? null,
      total: Number(total),
    }))

    const leadsCurrentPeriod = Number(absolutes.leadsCurrentPeriod) || 0
    const leadsLastPeriod = Number(absolutes.leadsPreviousPeriod) || 0
    const revenueCurrentPeriod = pageSales.salesCurrentPeriod.salesSummary.totalAmount / 100 || 0
    const revenueLastPeriod = pageSales.salesLastPeriod.salesSummary.totalAmount / 100 || 0
    const salesCurrentPeriodFinal = pageSales.salesCurrentPeriod.salesSummary.totalSales || 0
    const salesLastPeriodFinal = pageSales.salesLastPeriod.salesSummary.totalSales || 0
    const recurringSalesCurrentPeriod =
      pageSales.salesCurrentPeriod.salesSummary.recurringSales || 0
    const recurringSalesLastPeriod = pageSales.salesLastPeriod.salesSummary.recurringSales || 0

    return {
      sales: salesCurrentPeriodFinal,
      salesPercent: percentage(salesCurrentPeriodFinal, salesLastPeriodFinal),
      recurringSales: recurringSalesCurrentPeriod,
      recurringSalesPercent: percentage(recurringSalesCurrentPeriod, recurringSalesLastPeriod),
      revenue: revenueCurrentPeriod,
      revenuePercent: percentage(revenueCurrentPeriod, revenueLastPeriod),
      averageTicket: Number((revenueCurrentPeriod / salesCurrentPeriodFinal).toFixed(2)) || 0,
      averageTicketPercent:
        percentage(
          revenueCurrentPeriod / salesCurrentPeriodFinal,
          revenueLastPeriod / salesLastPeriodFinal,
        ) || 0,
      leads: leadsCurrentPeriod,
      leadsPercent: percentage(leadsCurrentPeriod, leadsLastPeriod),
      uniqueViews: Number(absoluteViews?.viewsCurrentMonth) || 0,
      uniqueViewsPercent: percentage(
        Number(absoluteViews?.viewsCurrentMonth) || 0,
        Number(absoluteViews?.viewsLastMonth) || 0,
      ),
      earningsPerClick: revenueCurrentPeriod / Number(absoluteViews?.clicksCurrentMonth) || 0,
      earningsPerClickPercent:
        percentage(
          revenueCurrentPeriod / Number(absoluteViews?.clicksCurrentMonth) || 0,
          revenueLastPeriod / Number(absoluteViews?.clicksLastMonth) || 0,
        ) || 0,
      nodes: nodes.map((node) => {
        const id = node.id
        const pageId = nodePage[id]!
        const data = {
          id,
          uniqueViews: funnelNodes[node.id]!,
          sales: pageSales.salesCurrentPeriod.pages[pageId]?.salesSummary.totalSales || 0,
          revenue:
            (pageSales.salesCurrentPeriod.pages[pageId]?.salesSummary.totalAmount || 0) / 100 || 0,
          leads: 0,
        }

        const type = nodeInfos[node.type]

        if (type === 'leads') {
          data.leads =
            Number(castedPageLeads.find(({ pageId }) => pageId === nodePage[node.id])?.total) || 0
        }

        return data
      }),
      edges: edgesWithPageIds.map((edge) => {
        const sourcePageId = edge.sourcePageId || nodePage[edge.source]
        const targetPageId = edge.targetPageId || nodePage[edge.target]
        const metrics =
          analyticsData.find(
            ({ fromPageId, toPageId }) => fromPageId === sourcePageId && toPageId === targetPageId,
          )?.uniqueViews || 0

        const trafficPercent =
          Math.min((Number(metrics) * 100) / funnelNodes[edge.source]!, 100) || 0

        return {
          traffic: Number(metrics),
          trafficPercent,
          source: edge.source,
          target: edge.target,
        }
      }),
    }
  }

  /**
   * Calcula os períodos de tempo para análise de dados.
   *
   * @param period - Pode ser um número representando a quantidade de dias para o período atual,
   * ou um objeto contendo as datas de início e fim do período atual.
   *
   * @returns Um objeto contendo os períodos atual e anterior, bem como a quantidade de dias em cada período.
   *
   * @throws {httpErrors.badRequest} Se o período fornecido for inválido.
   */
  private calculatePeriods(period: PeriodUnion): CalculatePeriodsResponse {
    const response: CalculatePeriodsResponse = {
      currentPeriod: {
        startDate: new Date(),
        endDate: new Date(),
      },
      previousPeriod: {
        startDate: new Date(),
        endDate: new Date(),
      },
      currentPeriodDays: 0,
      previousPeriodDays: 0,
    }

    if (typeof period === 'number') {
      const tomorrowAtMidnight = new DateBuilder().tomorrowAtMidnight().getDate()

      response.currentPeriodDays = period
      response.previousPeriodDays = response.currentPeriodDays * 2

      response.currentPeriod = {
        startDate: subDays(tomorrowAtMidnight, response.currentPeriodDays),
        endDate: tomorrowAtMidnight,
      }

      response.previousPeriod = {
        startDate: subDays(tomorrowAtMidnight, response.previousPeriodDays),
        endDate: response.currentPeriod.startDate,
      }
    } else if (typeof period === 'object') {
      const startDate = parse(period.startDate, 'yyyy-MM-dd', new Date())
      const endDate = addDays(parse(period.endDate, 'yyyy-MM-dd', new Date()), 1)

      response.currentPeriodDays = differenceInDays(endDate, startDate)
      response.previousPeriodDays = response.currentPeriodDays * 2
      response.currentPeriod = {
        startDate,
        endDate,
      }
      response.previousPeriod = {
        startDate: subDays(endDate, response.previousPeriodDays),
        endDate: startDate,
      }
    } else {
      throw httpErrors.badRequest('Invalid period')
    }

    return response
  }

  private async fetchFunnelData(
    funnelId: string,
    ownerId: string,
    log: FastifyBaseLogger | null,
  ): Promise<AnalyticsStructure2xx> {
    const headers = createInternalAuthHeaders(Env, ownerId)
    const [ok, error, response] = t(await this.funnelsApi.analyticsStructure(funnelId, { headers }))

    if (!ok) {
      log?.error(error, 'Could not fetch funnel data')
      throw httpErrors.internalServerError('Failed to fetch funnel data')
    }

    return response
  }

  private async getSalesCountByPage(
    pageIds: string[],
    period: {
      startDate: Date
      endDate: Date
    },
    areFeesApplied: boolean,
    sellerId: string,
  ): Promise<SalesData> {
    if (!pageIds.length) {
      return {
        salesSummary: {
          totalSales: 0,
          totalAmount: 0,
          recurringSales: 0,
          totalAmountRecurringSales: 0,
        },
        pages: {},
      }
    }

    const trackings = await this.db
      .selectFrom('payments.Trackings')
      .select(['pageId', 'id as trackingId'])
      .where('pageId', 'in', pageIds)
      .where((eb) =>
        eb.and([eb('createdAt', '>=', period.startDate), eb('createdAt', '<=', period.endDate)]),
      )
      .$castTo<{ pageId: string; trackingId: string }>()
      .execute()

    if (!trackings.length) {
      return {
        salesSummary: {
          totalSales: 0,
          totalAmount: 0,
          recurringSales: 0,
          totalAmountRecurringSales: 0,
        },
        pages: {},
      }
    }

    const allTrackingIds = trackings.map(({ trackingId }) => trackingId)

    const transactionData = await this.getTransationAmountsByTrackingIds(
      allTrackingIds,
      areFeesApplied,
      sellerId,
    )

    const pageSalesData = trackings.reduce(
      (acc, { trackingId, pageId }) => {
        const normalAmount = transactionData.normal[trackingId] || 0
        const recurringAmount = transactionData.recurring[trackingId] || 0
        const totalAmount = normalAmount + recurringAmount

        if (!acc.pages[pageId]) {
          acc.pages[pageId] = {
            trackings: [],
            salesSummary: {
              totalSales: 0,
              totalAmount: 0,
              recurringSales: 0,
              totalAmountRecurringSales: 0,
            },
          }
        }

        acc.pages[pageId].trackings.push({
          [trackingId]: { normalAmount, recurringAmount, totalAmount },
        })
        acc.pages[pageId].salesSummary.totalSales += totalAmount > 0 ? 1 : 0
        acc.pages[pageId].salesSummary.totalAmount += totalAmount
        acc.pages[pageId].salesSummary.recurringSales += recurringAmount > 0 ? 1 : 0
        acc.pages[pageId].salesSummary.totalAmountRecurringSales += recurringAmount

        acc.salesSummary.totalSales += totalAmount > 0 ? 1 : 0
        acc.salesSummary.totalAmount += totalAmount
        acc.salesSummary.recurringSales += recurringAmount > 0 ? 1 : 0
        acc.salesSummary.totalAmountRecurringSales += recurringAmount

        return acc
      },
      {
        salesSummary: {
          totalSales: 0,
          totalAmount: 0,
          recurringSales: 0,
          totalAmountRecurringSales: 0,
        },
        pages: {} as Record<string, PageSalesData>,
      },
    )

    return pageSalesData
  }

  private async getTransationAmountsByTrackingIds(
    trackingIds: string[],
    areFeesApplied: boolean,
    sellerId: string,
  ): Promise<TransactionAmountsByTrackingIds> {
    if (!trackingIds || !trackingIds.length) {
      return {
        normal: {},
        recurring: {},
      }
    }

    const [transactions, subscriptions] = await Promise.all([
      this.fetchTransactions(trackingIds),
      this.fetchSubscriptions(trackingIds),
    ])

    const subscriptionsTransactions = subscriptions.flatMap((subscription) => {
      return subscription.transactions.flatMap((transaction) => {
        return {
          transactionId: transaction.transactionId!,
          amount: transaction.amount!,
          affiliateSplits: subscription.affiliateSplits.map(({ affiliateAmount, affiliateId }) => ({
            affiliateAmount: affiliateAmount!,
            affiliateId,
          })),
          coproductionSplits: subscription.coproductionSplits.map(
            ({ coproductionAmount, coproducerId }) => ({
              coproductionAmount: coproductionAmount!,
              coproducerId,
            }),
          ),
          clickmaxFeeSplit: subscription.clickmaxFeeSplit,
          trackingId: subscription.trackingId,
        }
      })
    })

    const mergedTransactions = [
      ...this.processTransactions(subscriptionsTransactions, 'normal', sellerId, areFeesApplied),
      ...this.processTransactions(transactions, 'normal', sellerId, areFeesApplied),
    ]

    if (!mergedTransactions.length) {
      return {
        normal: {},
        recurring: {},
      }
    }

    const response: TransactionAmountsByTrackingIds = mergedTransactions.reduce(
      (acc, { trackingId, netAmount = 0, type }) => {
        acc[type] = acc[type] || {}
        acc[type][trackingId] = (acc[type][trackingId] || 0) + netAmount
        return acc
      },
      {
        normal: {} as Record<string, number>,
        recurring: {} as Record<string, number>,
      },
    )

    return response
  }

  private async fetchSubscriptions(trackingIds: string[]): Promise<Subscription[]> {
    const subscriptions = await this.db
      .selectFrom('payments.Subscriptions')
      .innerJoin(
        'payments.GatewayRecurrences',
        'payments.GatewayRecurrences.id',
        'payments.Subscriptions.gatewayRecurrenceId',
      )
      .innerJoin(
        'payments.Recurrences',
        'payments.Recurrences.id',
        'payments.GatewayRecurrences.recurrenceId',
      )
      .innerJoin('payments.Sellers', 'payments.Sellers.id', 'payments.Recurrences.sellerId')
      .innerJoin(
        'payments.GatewaySellers',
        'payments.GatewaySellers.sellerId',
        'payments.Sellers.id',
      )
      .leftJoin(
        'payments.Transactions',
        'payments.Transactions.subscriptionId',
        'payments.Subscriptions.id',
      )
      .leftJoin(
        'payments.AffiliateSplits',
        'payments.AffiliateSplits.subscriptionId',
        'payments.Subscriptions.id',
      )
      .leftJoin(
        'payments.CoproductionSplits',
        'payments.CoproductionSplits.subscriptionId',
        'payments.Subscriptions.id',
      )
      .select(({ eb }) => [
        'payments.Subscriptions.id as subscriptionId',
        'payments.Subscriptions.trackingId',
        jsonArrayFrom(
          eb
            .selectFrom('payments.Transactions')
            .innerJoin(
              'payments.GatewaySellers',
              'payments.GatewaySellers.id',
              'payments.Transactions.gatewaySellerId',
            )
            .select([
              'payments.Transactions.id as transactionId',
              'payments.Transactions.amount',
              'payments.Transactions.status',
              'payments.GatewaySellers.sellerId as ownerId',
            ])
            .groupBy(['payments.Transactions.id', 'payments.GatewaySellers.sellerId'])
            .where('payments.Transactions.status', '=', 'paid')
            .where('payments.Transactions.subscriptionId', '=', 'payments.Subscriptions.id'),
        ).as('transactions'),
        jsonArrayFrom(
          eb
            .selectFrom('payments.AffiliateSplits')
            .innerJoin(
              'payments.GatewaySellers',
              'payments.GatewaySellers.id',
              'payments.AffiliateSplits.gatewaySellerId',
            )
            .select([
              'payments.AffiliateSplits.amount as affiliateAmount',
              'payments.GatewaySellers.sellerId as affiliateId',
            ])
            .where('payments.AffiliateSplits.subscriptionId', '=', 'payments.Subscriptions.id'),
        ).as('affiliateSplits'),
        jsonArrayFrom(
          eb
            .selectFrom('payments.CoproductionSplits')
            .innerJoin(
              'payments.GatewaySellers',
              'payments.GatewaySellers.id',
              'payments.CoproductionSplits.gatewaySellerId',
            )
            .select([
              'payments.CoproductionSplits.amount as coproductionAmount',
              'payments.GatewaySellers.sellerId as coproducerId',
            ])
            .where('payments.CoproductionSplits.subscriptionId', '=', 'payments.Subscriptions.id'),
        ).as('coproductionSplits'),
      ])
      .where('payments.Subscriptions.trackingId', 'in', trackingIds)
      .groupBy([
        'payments.Subscriptions.id',
        'payments.Subscriptions.trackingId',
        'payments.GatewaySellers.sellerId',
      ])
      .execute()

    this.db.fixInnerSnakeCase(subscriptions, 'transactions')
    this.db.fixInnerSnakeCase(subscriptions, 'affiliateSplits')
    this.db.fixInnerSnakeCase(subscriptions, 'coproductionSplits')

    return subscriptions.map((subscription) => ({
      ...subscription,
      trackingId: subscription.trackingId ?? undefined,
      transactions: subscription.transactions.map((transaction) => ({
        ...transaction,
        status: transaction.status ?? undefined,
        transactionId: transaction.transactionId ?? undefined,
        amount: transaction.amount ?? undefined,
      })),
      affiliateSplits: subscription.affiliateSplits.map((affiliateSplit) => ({
        ...affiliateSplit,
        affiliateAmount: affiliateSplit.affiliateAmount ?? undefined,
      })),
      coproductionSplits: subscription.coproductionSplits.map((coproductionSplit) => ({
        ...coproductionSplit,
        coproductionAmount: coproductionSplit.coproductionAmount ?? undefined,
      })),
      clickmaxFeeSplit: Math.ceil(
        (subscription.transactions[0]?.amount || 0) * (Env.CLICKMAX_FEE / 100),
      ),
    }))
  }

  private async fetchTransactions(trackingIds: string[]): Promise<Transaction[]> {
    const transactions = await this.db
      .selectFrom('payments.Transactions')
      .innerJoin(
        'payments.GatewaySellers',
        'payments.GatewaySellers.id',
        'payments.Transactions.gatewaySellerId',
      )
      .select(({ eb }) => [
        'payments.Transactions.id as transactionId',
        'payments.Transactions.amount',
        'payments.Transactions.status',
        'payments.Transactions.trackingId',
        'payments.GatewaySellers.sellerId as ownerId',
        jsonArrayFrom(
          eb
            .selectFrom('payments.AffiliateSplits')
            .innerJoin(
              'payments.GatewaySellers',
              'payments.GatewaySellers.id',
              'payments.AffiliateSplits.gatewaySellerId',
            )
            .select([
              'payments.AffiliateSplits.amount as affiliateAmount',
              'payments.GatewaySellers.sellerId as affiliateId',
            ])
            .where('payments.AffiliateSplits.transactionId', '=', 'payments.Transactions.id'),
        ).as('affiliateSplits'),
        jsonArrayFrom(
          eb
            .selectFrom('payments.CoproductionSplits')
            .innerJoin(
              'payments.GatewaySellers',
              'payments.GatewaySellers.id',
              'payments.CoproductionSplits.gatewaySellerId',
            )
            .select([
              'payments.CoproductionSplits.amount as coproductionAmount',
              'payments.GatewaySellers.sellerId as coproducerId',
            ])
            .where('payments.CoproductionSplits.transactionId', '=', 'payments.Transactions.id'),
        ).as('coproductionSplits'),
      ])
      .where('payments.Transactions.status', '=', 'paid')
      .where('payments.Transactions.trackingId', 'in', trackingIds)
      .groupBy(['payments.Transactions.id', 'payments.GatewaySellers.sellerId'])
      .execute()

    this.db.fixInnerSnakeCase(transactions, 'affiliateSplits')
    this.db.fixInnerSnakeCase(transactions, 'coproductionSplits')

    return transactions.map((transaction) => ({
      ...transaction,
      trackingId: transaction.trackingId ?? undefined,
      clickmaxFeeSplit: Math.ceil((transaction.amount || 0) * (Env.CLICKMAX_FEE / 100)),
    }))
  }

  private processTransactions(
    transactions: Transaction[],
    type: 'normal' | 'recurring',
    sellerId: string,
    areFeesApplied: boolean,
  ): ProcessedTransaction[] {
    return transactions.map(
      ({
        transactionId,
        amount,
        affiliateSplits,
        coproductionSplits,
        clickmaxFeeSplit,
        trackingId,
      }) => {
        const sellerAffiliate = affiliateSplits.find(({ affiliateId }) => affiliateId === sellerId)
        const sellerCoproducer = coproductionSplits.find(
          ({ coproducerId }) => coproducerId === sellerId,
        )
        const commissionAmount =
          (sellerAffiliate?.affiliateAmount || 0) + (sellerCoproducer?.coproductionAmount || 0)
        const affiliateAmount = affiliateSplits[0]?.affiliateAmount || 0
        const coproductionAmount = coproductionSplits.reduce(
          (acc, { coproductionAmount = 0 }) => acc + coproductionAmount,
          0,
        )
        const netAmount = amount
          ? amount - affiliateAmount - coproductionAmount - clickmaxFeeSplit
          : 0

        return {
          transactionId,
          trackingId: trackingId!,
          netAmount: areFeesApplied
            ? sellerAffiliate || sellerCoproducer
              ? commissionAmount
              : netAmount
            : amount,
          type,
        }
      },
    )
  }

  async fetchLeadsCount(pageIds: string[], currentPeriod: Period, previousPeriod: Period) {
    const absolutes = await this.db
      .selectFrom('crm.Leads')
      .select(({ fn }) => [
        fn
          .count('crm.Leads.id')
          .distinct()
          .filterWhere('crm.Leads.pageId', 'in', pageIds)
          .filterWhere('crm.Leads.createdAt', '>=', currentPeriod.startDate)
          .filterWhere('crm.Leads.createdAt', '<', currentPeriod.endDate)
          .as('leadsCurrentPeriod'),
        fn
          .count('crm.Leads.id')
          .distinct()
          .filterWhere('crm.Leads.pageId', 'in', pageIds)
          .filterWhere('crm.Leads.createdAt', '>=', previousPeriod.startDate)
          .filterWhere('crm.Leads.createdAt', '<', previousPeriod.endDate)
          .as('leadsPreviousPeriod'),
      ])
      .executeTakeFirstOrThrow()

    return {
      leadsCurrentPeriod: Number(absolutes.leadsCurrentPeriod) || 0,
      leadsPreviousPeriod: Number(absolutes.leadsPreviousPeriod) || 0,
    }
  }

  async fetchAnalyticsData(
    edges: {
      sourcePageId: string | undefined
      targetPageId: string | undefined
      source: string
      sourceSlug: string
      target: string
      targetSlug: string
    }[],
    pageIds: string[],
    sellerId: string,
    createdAt: Date,
    log: FastifyBaseLogger | null,
  ): Promise<AnalyticsData[]> {
    const validEdges = edges.filter(
      ({ sourcePageId, targetPageId }) => sourcePageId && targetPageId,
    )

    if (validEdges.length === 0) {
      log?.warn('No valid edges with sourcePageId and targetPageId found for analytics')
      return []
    }

    if (edges.some(({ sourcePageId, targetPageId }) => sourcePageId && targetPageId)) {
      const uniqueViews = this.clickhouseDb
        .with('FilteredPageViews', (eb) =>
          eb
            .selectFrom('PageViews')
            .select(['PageViews.visitorId', 'PageViews.pageId', 'PageViews.createdAt'])
            .where('PageViews.pageId', 'in', pageIds)
            .where('PageViews.ownerId', '=', sellerId)
            .where('PageViews.createdAt', '>', createdAt),
        )
        .selectFrom('FilteredPageViews as fromPV')
        .innerJoin('FilteredPageViews as toPV', 'fromPV.visitorId', 'toPV.visitorId')
        .where('fromPV.pageId', 'in', pageIds)
        .where('toPV.pageId', 'in', pageIds)
        .where('fromPV.createdAt', '>', createdAt)
        .where('toPV.createdAt', '>', createdAt)
        .select(({ eb }) => [
          'fromPV.pageId as fromPageId',
          'toPV.pageId as toPageId',
          eb
            .fn<number>('countDistinct', ['fromPV.visitorId', 'fromPV.pageId', 'toPV.pageId'])
            .as('uniqueViews'),
        ])
        .groupBy(['fromPV.pageId', 'toPV.pageId'])
        .execute()

      return uniqueViews
    }
    return []
  }

  async funnelDetails({
    pageIds,
    currentDate,
    lastDate,
    sellerId,
  }: {
    pageIds: string[]
    currentDate: Date
    lastDate: Date
    sellerId: string
  }): Promise<FunnelDetailsResponse> {
    if (!pageIds.length) {
      return {
        multiples: [],
        absolutes: {
          viewsCurrentMonth: 0,
          viewsLastMonth: 0,
          clicksCurrentMonth: 0,
          clicksLastMonth: 0,
        },
      }
    }

    const absolutesQuery = this.clickhouseDb
      .with('FilteredPageViews', (eb) =>
        eb
          .selectFrom('PageViews')
          .select(['PageViews.visitorId', 'PageViews.pageId', 'PageViews.createdAt'])
          .where('PageViews.pageId', 'in', pageIds)
          .where('PageViews.ownerId', '=', sellerId),
      )
      .selectFrom('FilteredPageViews as fpv')
      .select(({ eb }) => [
        eb
          .fn<number>('countIfDistinct', ['fpv.visitorId', eb('fpv.createdAt', '>', currentDate)])
          .as('viewsCurrentMonth'),
        eb
          .fn<number>('countIfDistinct', ['fpv.visitorId', eb('fpv.createdAt', '>', lastDate)])
          .as('viewsLastMonth'),
        eb.fn<number>('countIf', [eb('fpv.createdAt', '>', currentDate)]).as('clicksCurrentMonth'),
        eb.fn<number>('countIf', [eb('fpv.createdAt', '>', lastDate)]).as('clicksLastMonth'),
      ])

    const multiplesResponseQuery = this.clickhouseDb
      .with('FilteredPageViews', (eb) =>
        eb
          .selectFrom('PageViews')
          .select(['PageViews.visitorId', 'PageViews.pageId', 'PageViews.createdAt'])
          .where('PageViews.pageId', 'in', pageIds)
          .where('PageViews.ownerId', '=', sellerId),
      )
      .selectFrom('FilteredPageViews as fpv')
      .select(({ eb }) => [
        'fpv.pageId as pageId',
        eb
          .fn<number>('countIfDistinct', ['fpv.visitorId', eb('fpv.createdAt', '>', currentDate)])
          .as('viewsCurrentMonth'),
      ])
      .groupBy('fpv.pageId')

    const [absolutes, multiples] = await Promise.all([
      absolutesQuery.executeTakeFirstOrThrow(),
      multiplesResponseQuery.execute(),
    ])

    return {
      multiples,
      absolutes: {
        viewsCurrentMonth: absolutes!.viewsCurrentMonth || 0,
        viewsLastMonth: absolutes!.viewsLastMonth || 0,
        clicksCurrentMonth: absolutes!.clicksCurrentMonth || 0,
        clicksLastMonth: absolutes!.clicksLastMonth || 0,
      },
    }
  }

  calculateFunnelNodes(pages: PageData[], multiples: MultiplesData[]): Record<string, number> {
    return pages.reduce((acc: Record<string, number>, page) => {
      const views = multiples?.find(({ pageId }) => pageId === page.id)
      if (!page.funnelNodeId) {
        return acc
      }
      acc[page.funnelNodeId] = Number(views?.viewsCurrentMonth || 0)
      return acc
    }, {})
  }
}
