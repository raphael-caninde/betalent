import type { ClickhouseKyselyDb } from '@clickmax/clickhouse'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { FlowsKyselyDb } from '@clickmax/models/flows'
import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { StorageS3 } from '@clickmax/storage'
import { endOfMonth, endOfYear, format, startOfMonth, startOfYear, subMonths } from 'date-fns'
import { sql } from 'kysely'
import { AnalyticsService } from '../analytics/service.js'
import { CrmLeadActivitiesService } from '../lead-activities/services/services.crm.js'
import { HermesLeadActivitiesService } from '../lead-activities/services/services.hermes.js'
import { PaymentsLeadActivitiesService } from '../lead-activities/services/services.payments.js'
import { LeadActivitiesService } from '../lead-activities/services.js'
import { definedInProd } from '../util/assert.js'
import {
  EMPTY_FUNNELS_OVERVIEW,
  type FunnelMetadata,
  type FunnelSalesOverviewEntry,
  type FunnelStats,
  type FunnelsOverviewResponse,
} from './models.js'

export class DashboardService {
  public hermes: HermesLeadActivitiesService
  public crm: CrmLeadActivitiesService
  public payments: PaymentsLeadActivitiesService
  public leadActivities: LeadActivitiesService
  public analyticsService: AnalyticsService

  constructor(
    protected crmDb: CrmKyselyDb,
    protected apiDb: ApiKyselyDb,
    protected hermesDb: HermesKyselyDb,
    protected paymentsDb: PaymentsKyselyDb,
    protected productsDb: ProductsKyselyDb,
    protected clickhouseDb: ClickhouseKyselyDb,
    protected flowsDb: FlowsKyselyDb,
    protected funnelsDb: FunnelsKyselyDb,
    protected s3 = definedInProd<StorageS3>('s3'),
  ) {
    this.hermes = new HermesLeadActivitiesService(crmDb, hermesDb)
    this.crm = new CrmLeadActivitiesService(apiDb, crmDb)
    this.payments = new PaymentsLeadActivitiesService(crmDb, paymentsDb)
    this.leadActivities = new LeadActivitiesService(
      crmDb,
      apiDb,
      hermesDb,
      paymentsDb,
      productsDb,
      s3,
    )
    this.analyticsService = new AnalyticsService(crmDb)
  }

  //Primeira seção do dashboard
  async getFunnelAnalytics(ownerId: string, projectSlug?: string, funnelIds?: string[]) {
    const projectQuery = this.apiDb
      .selectFrom('Projects')
      .select('id')
      .where('ownerId', '=', ownerId)

    if (projectSlug) {
      projectQuery.where('slug', '=', projectSlug)
    }

    const projectIds = (await projectQuery.execute()).map((p) => p.id)

    let targetFunnelIds = funnelIds

    if (!targetFunnelIds || targetFunnelIds.length === 0) {
      const funnels = await this.apiDb
        .selectFrom('Funnels')
        .select('id')
        .where('projectId', 'in', projectIds)
        .execute()
      targetFunnelIds = funnels.map((f) => f.id)
    }

    let pagesQuery = this.apiDb.selectFrom('Pages').select('id')

    if (targetFunnelIds.length > 0) {
      pagesQuery = pagesQuery.where('funnelId', 'in', targetFunnelIds)
    } else {
      pagesQuery = pagesQuery.where('funnelId', 'is', null).where('projectId', 'in', projectIds)
    }

    const pages = await pagesQuery.execute()
    const pageIds = pages.map((p) => p.id)

    if (pageIds.length === 0) {
      return {
        steps: {
          totalVisitors: 0,
          totalLeads: 0,
          totalMessagesSent: 0,
          totalEngagedContacts: 0,
          totalOfferViews: 0,
          totalProductsSold: 0,
          totalInSales: 0,
          averageTicket: 0,
        },
        stats: {
          totalVisitors: 1,
          totalLeads: 0.1,
          totalMessagesSent: 0.1,
          totalEngagedContacts: 0.1,
          totalOfferViews: 0.1,
          totalProductsSold: 0.1,
          totalInSales: 0,
          averageTicket: 0,
        },
        salesHistory: [],
      }
    }

    const analyticsData = (
      await this.clickhouseDb
        .selectFrom('PageViews')
        .select(({ fn }) => [
          'pageId',
          fn.countAll().as('totalViews'),
          sql<number>`COUNT(DISTINCT visitor_id)`.as('uniqueViews'),
        ])
        .where('pageId', 'in', pageIds)
        .groupBy('pageId')
        .execute()
    ).map((row) => ({
      pageId: row.pageId,
      totalViews: Number(row.totalViews),
      uniqueViews: Number(row.uniqueViews),
    }))

    const totalVisitors = analyticsData.reduce((sum, row) => sum + row.uniqueViews, 0)

    const { totalLeads, totalEngagedContacts } = await this.retrieveLeadStatistics(ownerId, pageIds)

    // TODO Não há relacionamento direto ou indireto da mensagem com determinado projeto ou funil. Ela é simplesmente pelo ownerId e leadId. Com isso, não é possível filtrar por mensagens enviadas em determinado funil.
    const [totalMessagesSent, totalInSales, totalOfferViews, totalProductsSold, salesHistory] =
      await Promise.all([
        this.getTotalMessagesSent(ownerId),
        this.getTotalInSales(ownerId),
        this.countDistinctLeadViews(pageIds),
        this.getTotalProductsSold(ownerId, projectIds),
        this.getFunnelSalesOverview(ownerId, projectIds),
      ])
    const averageTicket =
      totalProductsSold === 0 ? 0 : Number((totalInSales / totalProductsSold).toFixed(2))

    const rawStats = {
      totalVisitors,
      totalLeads,
      totalMessagesSent,
      totalEngagedContacts,
      totalOfferViews,
      totalProductsSold,
      totalInSales,
      averageTicket,
    }

    return {
      steps: rawStats,
      stats: this.normalizeStats(rawStats),
      salesHistory,
    }
  }

  private async getTotalMessagesSent(ownerId: string): Promise<number> {
    const result = await this.hermesDb
      .selectFrom('MessageInstances')
      .innerJoin('Messages', 'Messages.id', 'MessageInstances.messageId')
      .select(({ fn }) => fn.countAll().as('count'))
      .where('Messages.ownerId', '=', ownerId)
      .where('MessageInstances.status', '!=', 'failed')
      .executeTakeFirst()

    return Number(result?.count ?? 0)
  }

  private normalizeStats(raw: FunnelStats): FunnelStats {
    const safeDiv = (num: number, denom: number) => {
      if (denom === 0) return 1
      const result = (num / denom) * 100
      return result === 0 ? 1 : result
    }

    return {
      totalVisitors: raw.totalVisitors === 0 ? 1 : 100,
      totalLeads: safeDiv(raw.totalLeads, raw.totalVisitors),
      totalMessagesSent: raw.totalMessagesSent === 0 ? 1 : 80,
      totalEngagedContacts: safeDiv(raw.totalEngagedContacts, raw.totalMessagesSent),
      totalOfferViews: raw.totalOfferViews === 0 ? 1 : 60,
      totalProductsSold: safeDiv(raw.totalProductsSold, raw.totalOfferViews),
      totalInSales: raw.totalInSales ?? 0,
      averageTicket: raw.averageTicket,
    }
  }

  async getTotalProductsSold(ownerId: string, projectIds?: string[]): Promise<number> {
    let offerIds: string[] | undefined = undefined

    if (projectIds && projectIds.length > 0) {
      const offers = await this.productsDb
        .selectFrom('Offers')
        .innerJoin('Products', 'Products.id', 'Offers.productId')
        .select(['Offers.id'])
        .where('Products.projectId', 'in', projectIds)
        .execute()
      offerIds = offers.map((o) => o.id)
      if (offerIds.length === 0) return 0
    }

    const result = await this.paymentsDb
      .selectFrom('GatewaySellers')
      .innerJoin('Transactions', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
      .select(({ fn }) => fn.countAll().as('totalNumberOfSales'))
      .where('GatewaySellers.sellerId', '=', ownerId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .where('Transactions.status', '=', 'paid')
      .$if(Boolean(offerIds && offerIds.length > 0), (qb) =>
        qb.where('Transactions.offerId', 'in', offerIds!),
      )
      .executeTakeFirst()

    return Number(result?.totalNumberOfSales ?? 0)
  }

  private async countDistinctLeadViews(pageIds: string[]): Promise<number> {
    if (pageIds.length === 0) return 0

    const checkoutPages = await this.apiDb
      .selectFrom('Pages')
      .select('id')
      .where('id', 'in', pageIds)
      .where('type', '=', 'Checkout')
      .execute()

    const checkoutPageIds = checkoutPages.map((p) => p.id)
    if (checkoutPageIds.length === 0) return 0

    const result = await this.clickhouseDb
      .selectFrom('PageViews')
      .select(({ fn }) => fn.countAll().as('count'))
      .where('pageId', 'in', checkoutPageIds)
      .executeTakeFirst()

    return Number(result?.count ?? 0)
  }

  private async retrieveLeadStatistics(ownerId: string, pageIds: string[]) {
    if (pageIds.length === 0) {
      return {
        totalLeads: 0,
        totalEngagedContacts: 0,
      }
    }

    const result = await this.crmDb
      .with('total_leads', (db) =>
        db
          .selectFrom('Leads')
          .select((eb) => eb.fn.countAll().as('count'))
          .where('ownerId', '=', ownerId)
          .where('pageId', 'in', pageIds),
      )
      .with('engaged_contacts', (db) =>
        db
          .selectFrom('LeadActivity')
          .innerJoin('Leads', 'Leads.id', 'LeadActivity.leadId')
          .select((eb) => eb.fn.countAll().as('count'))
          .where('Leads.ownerId', '=', ownerId)
          .where('Leads.pageId', 'in', pageIds)
          .where('LeadActivity.eventName', 'in', [
            'hermes.email.opened.v1',
            'hermes.telegram.chat.start.v1',
            'hermes.whatsapp.chat.start.v1',
          ]),
      )
      .selectFrom(['total_leads', 'engaged_contacts'])
      .select(['total_leads.count as totalLeads', 'engaged_contacts.count as totalEngagedContacts'])
      .executeTakeFirstOrThrow()

    return {
      totalLeads: Number(result.totalLeads ?? 0),
      totalEngagedContacts: Number(result.totalEngagedContacts ?? 0),
    }
  }

  //Total de vendas
  private async getTotalInSales(ownerId: string): Promise<number> {
    const transactions = await this.paymentsDb
      .selectFrom('GatewaySellers')
      .innerJoin('Transactions', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
      .innerJoin('Gateways', 'Gateways.id', 'GatewaySellers.gatewayId')
      .select(['Transactions.id', 'Transactions.offerId', 'Transactions.orderBumpIds'])
      .where('GatewaySellers.sellerId', '=', ownerId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .where('Gateways.name', '=', 'iopay')
      .where('Transactions.status', '=', 'paid')
      .where('Transactions.amount', '>', 0)
      .execute()

    if (!transactions.length) return 0

    const allOfferIds = new Set<string>()
    for (const tx of transactions) {
      allOfferIds.add(tx.offerId)

      if (tx.orderBumpIds?.length) {
        for (const id of tx.orderBumpIds) {
          allOfferIds.add(id)
        }
      }
    }

    const offers = await this.productsDb
      .selectFrom('Offers')
      .select(['id', 'newPrice', 'originalPrice'])
      .where('id', 'in', [...allOfferIds])
      .execute()

    const offersById = new Map(offers.map((o) => [o.id, o]))

    let total = 0

    for (const tx of transactions) {
      const main = offersById.get(tx.offerId)
      if (main) {
        total += main.newPrice ?? main.originalPrice ?? 0
      }

      if (tx.orderBumpIds?.length) {
        for (const bumpId of tx.orderBumpIds) {
          const bump = offersById.get(bumpId)
          if (bump) {
            total += bump.newPrice ?? bump.originalPrice ?? 0
          }
        }
      }
    }

    return total / 100
  }

  async getFunnelSalesOverview(
    ownerId: string,
    projectIds: string[],
  ): Promise<FunnelSalesOverviewEntry[]> {
    const today = new Date()

    const months = Array.from({ length: 6 }).map((_, i) => {
      const date = subMonths(today, 5 - i)
      return {
        label: date.toLocaleString('default', { month: 'short' }).toUpperCase(),
        start: startOfMonth(date),
        end: endOfMonth(date),
      }
    })

    if (!projectIds || projectIds.length === 0) {
      return months.map(({ label }) => ({
        label,
        leads: 0,
        transactions: 0,
        messagesSent: 0,
        averageTicket: 0,
      }))
    }

    const pages = await this.apiDb
      .selectFrom('Pages')
      .select(['id'])
      .where('projectId', 'in', projectIds)
      .execute()

    const pageIds = pages.map((p) => p.id)
    if (pageIds.length === 0) {
      return months.map(({ label }) => ({
        label,
        leads: 0,
        transactions: 0,
        messagesSent: 0,
        averageTicket: 0,
      }))
    }

    const leads = await this.crmDb
      .selectFrom('Leads')
      .select(['id', 'createdAt'])
      .where('ownerId', '=', ownerId)
      .where('pageId', 'in', pageIds)
      .execute()

    if (leads.length === 0) {
      return months.map(({ label }) => ({
        label,
        leads: 0,
        transactions: 0,
        messagesSent: 0,
        averageTicket: 0,
      }))
    }

    const leadIds = leads.map((l) => l.id)

    const [transactions, messages] = await Promise.all([
      this.paymentsDb
        .selectFrom('Transactions')
        .select(['createdAt', 'amount'])
        .where('status', '=', 'paid')
        .where('gatewaySellerId', 'in', (eb) =>
          eb.selectFrom('GatewaySellers').select('id').where('sellerId', '=', ownerId),
        )
        .execute(),

      this.hermesDb
        .selectFrom('MessageInstances')
        .select(['id', 'sentAt'])
        .where('leadId', 'in', leadIds)
        .execute(),
    ])

    const result = months.map(({ label, start, end }) => {
      const leadsInMonth = leads.filter((l) => l.createdAt >= start && l.createdAt <= end).length
      const transactionsInMonth = transactions.filter(
        (t) => t.createdAt >= start && t.createdAt <= end,
      )
      const totalTransactions = transactionsInMonth.length
      const totalAmount = transactionsInMonth.reduce((sum, t) => sum + (t.amount ?? 0), 0)
      const messagesInMonth = messages.filter(
        (m) => m.sentAt && m.sentAt >= start && m.sentAt <= end,
      ).length

      const averageTicket = totalTransactions > 0 ? totalAmount / totalTransactions / 100 : 0

      return {
        label,
        leads: leadsInMonth,
        transactions: totalTransactions,
        messagesSent: messagesInMonth,
        averageTicket,
      }
    })

    return result
  }

  //Segunda seção do dashboard
  async getRecentLeadActivities(ownerId: string, limit: number) {
    const recentActivities = await this.crmDb
      .selectFrom('LeadActivity')
      .innerJoin('Leads', 'Leads.id', 'LeadActivity.leadId')
      .select(['LeadActivity.leadId'])
      .where('Leads.ownerId', '=', ownerId)
      .orderBy('LeadActivity.createdAt', 'desc')
      .limit(limit)
      .execute()

    const recentLeadIds = [...new Set(recentActivities.map((a) => a.leadId))]
    if (!recentLeadIds.length) return []

    const leadTags = await this.crmDb
      .selectFrom('AppliedTags')
      .innerJoin('Tags', 'Tags.id', 'AppliedTags.tagId')
      .select(['AppliedTags.leadId', 'Tags.name'])
      .where('AppliedTags.leadId', 'in', recentLeadIds)
      .execute()

    const tagsByLead: Record<string, string[]> = {}
    for (const tag of leadTags) {
      tagsByLead[tag.leadId] = [...(tagsByLead[tag.leadId] ?? []), tag.name]
    }

    const enrichedActivities = (
      await Promise.all(
        recentLeadIds.map((leadId) =>
          this.leadActivities.listActivitiesWithEntitiesByLeadId(leadId, ownerId),
        ),
      )
    )
      .flat()
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit)

    const enrichedActivitiesWithTags = enrichedActivities.map((activity) => ({
      ...activity,
      tags: tagsByLead[activity.leadId] ?? [],
    }))

    return enrichedActivitiesWithTags
  }

  //Terceira seção do dashboard
  async getTopSellingProducts(ownerId: string, projectSlug?: string) {
    const now = new Date()
    const startYear = startOfYear(now)
    const endYear = endOfYear(now)

    const projectIdsQuery = this.apiDb
      .selectFrom('Projects')
      .select('id')
      .where('ownerId', '=', ownerId)

    if (projectSlug) {
      projectIdsQuery.where('slug', '=', projectSlug)
    }

    const projectIds = (await projectIdsQuery.execute()).map((p) => p.id)

    const products = await this.productsDb
      .selectFrom('Products')
      .select(['id', 'name'])
      .where('ownerId', '=', ownerId)
      .where('projectId', 'in', projectIds)
      .execute()

    const productIds = products.map((p) => p.id)
    const productNames = Object.fromEntries(products.map((p) => [p.id, p.name]))
    const totalProductsRegistered = products.length

    if (!productIds.length) {
      return {
        totalProductsRegistered,
        totalProductsSold: 0,
        topProducts: [],
      }
    }

    const offers = await this.productsDb
      .selectFrom('Offers')
      .select(['id', 'productId'])
      .where('productId', 'in', productIds)
      .execute()

    const offerToProduct = Object.fromEntries(offers.map((o) => [o.id, o.productId]))
    const offerIds = offers.map((o) => o.id)

    if (!offerIds.length) {
      return {
        totalProductsRegistered,
        totalProductsSold: 0,
        topProducts: products.map((p) => ({
          name: p.name,
          totalSales: 0,
          yearSales: 0,
          lastSaleMonth: '',
          lastSaleYear: '',
        })),
      }
    }

    const transactions = await this.paymentsDb
      .selectFrom('Transactions')
      .select(['offerId', 'amount', 'createdAt'])
      .where('offerId', 'in', offerIds)
      .where('status', '=', 'paid')
      .execute()

    const salesByProduct: Record<
      string,
      {
        totalAmount: number
        yearAmount: number
        lastSaleAt?: Date
      }
    > = {}

    for (const transaction of transactions) {
      const productId = offerToProduct[transaction.offerId]
      if (!productId) continue

      if (!salesByProduct[productId]) {
        salesByProduct[productId] = {
          totalAmount: 0,
          yearAmount: 0,
        }
      }

      const amount = transaction.amount ?? 0
      salesByProduct[productId].totalAmount += amount

      if (transaction.createdAt >= startYear && transaction.createdAt <= endYear) {
        salesByProduct[productId].yearAmount += amount
      }

      if (
        !salesByProduct[productId].lastSaleAt ||
        transaction.createdAt > salesByProduct[productId].lastSaleAt
      ) {
        salesByProduct[productId].lastSaleAt = transaction.createdAt
      }
    }

    const topProducts = productIds
      .map((productId) => {
        const sales = salesByProduct[productId]
        const totalSales = sales?.totalAmount ?? 0
        const yearSales = sales?.yearAmount ?? 0
        const lastSaleAt = sales?.lastSaleAt

        return {
          name: productNames[productId] ?? 'Unknown',
          totalSales: totalSales / 100,
          yearSales: yearSales / 100,
          lastSaleMonth: lastSaleAt ? format(lastSaleAt, 'MMMM') : '',
          lastSaleYear: lastSaleAt ? format(lastSaleAt, 'yyyy') : '',
        }
      })
      .sort((a, b) => b.totalSales - a.totalSales)
      .slice(0, 5)

    const totalProductsSold = transactions.length

    return {
      totalProductsRegistered,
      totalProductsSold,
      topProducts,
    }
  }

  // 4 seção do dashboard
  async getFlowsOverview(ownerId: string, projectSlug: string) {
    const project = await this.apiDb
      .selectFrom('Projects')
      .select('id')
      .where('ownerId', '=', ownerId)
      .where('slug', '=', projectSlug)
      .executeTakeFirstOrThrow()

    const rows = await this.flowsDb
      .selectFrom('Flows')
      .innerJoin('FlowInstances', (join) => join.onRef('Flows.id', '=', 'FlowInstances.flowId'))
      .select([
        'Flows.id as flowId',
        'Flows.name',
        sql<number>`COUNT(*)`.as('executions'),
        sql<number>`COUNT(*) FILTER (
          WHERE "FlowInstances"."status" = 'finished'
          AND (
            "FlowInstances"."state"::jsonb ? 'telegramBotId'
            OR "FlowInstances"."state"::jsonb ? 'chatTid'
          )
        )`.as('reach'),
      ])
      .where('Flows.ownerId', '=', ownerId)
      .where('Flows.projectId', '=', project.id)
      .groupBy(['Flows.id', 'Flows.name'])
      .orderBy('executions', 'desc')
      .limit(6)
      .execute()

    const topFlows = rows.map((r) => ({
      name: r.name,
      executions: Number(r.executions),
      reach: Number(r.reach),
    }))

    const totalExecutions = rows.reduce((sum, r) => sum + Number(r.executions), 0)
    const activeFlows = rows.filter((r) => Number(r.executions) > 0).length

    return {
      totalExecutions,
      activeFlows,
      topFlows,
    }
  }

  //quarta seção do dashboard
  async getMostAccessedSalesPages(ownerId: string, projectSlug: string, limit = 5) {
    const now = new Date()
    const months = Array.from({ length: 12 }).map((_, i) => {
      const d = subMonths(now, 11 - i)
      return {
        label: d.toLocaleString('default', { month: 'short' }).toUpperCase(),
        year: d.getFullYear(),
        start: startOfMonth(d),
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      }
    })

    const pages = await this.apiDb
      .selectFrom('Pages')
      .select(['id', 'name', 'seoName', 'funnelId', 'published'])
      .where('projectId', '=', (eb) =>
        eb
          .selectFrom('Projects')
          .select('id')
          .where('slug', '=', projectSlug)
          .where('ownerId', '=', ownerId),
      )
      .where('type', '=', 'Checkout')
      .execute()

    if (pages.length === 0) {
      return {
        summary: {
          totalPages: 0,
          totalVisits: 0,
          averageAccess: 0,
        },
        pages: [],
      }
    }

    const pageIds = pages.map((p) => p.id)
    const funnelIds = pages.map((p) => p.funnelId).filter(Boolean) as string[]

    const funnels = await this.apiDb
      .selectFrom('Funnels')
      .select(['id', 'name'])
      .where('id', 'in', funnelIds)
      .execute()

    const funnelMap = new Map(funnels.map((f) => [f.id, f.name]))

    const firstMonthStart = months[0]?.start ?? new Date(0)

    const rawVisits = await this.clickhouseDb
      .selectFrom('PageViews')
      .select([
        'pageId',
        sql<string>`formatDateTime(created_at, '%Y-%m')`.as('month'),
        sql<number>`count(*)`.as('total'),
      ])
      .where('pageId', 'in', pageIds)
      .where(
        sql`toStartOfMonth(created_at)`,
        '>=',
        sql`toDate(${format(firstMonthStart, 'yyyy-MM-dd')})`,
      )
      .groupBy(['pageId', sql`month`])
      .execute()

    const visitsByPageMonth = new Map<string, Map<string, number>>()
    const visitsTotalByPage = new Map<string, number>()

    for (const { pageId, month, total } of rawVisits) {
      if (!visitsByPageMonth.has(pageId)) {
        visitsByPageMonth.set(pageId, new Map())
      }

      const monthMap = visitsByPageMonth.get(pageId)!
      monthMap.set(month, Number(total))

      visitsTotalByPage.set(pageId, (visitsTotalByPage.get(pageId) ?? 0) + Number(total))
    }

    const topPages = pages
      .map((page) => {
        const monthMap = visitsByPageMonth.get(page.id) ?? new Map()

        const monthlyViews = months.map(({ label, year, key }) => ({
          label,
          year,
          count: monthMap.get(key) ?? 0,
        }))

        return {
          id: page.id,
          name: page.name,
          funnelName: (page.funnelId && funnelMap.get(page.funnelId)) || null,
          totalVisits: visitsTotalByPage.get(page.id) ?? 0,
          monthlyViews,
        }
      })
      .sort((a, b) => b.totalVisits - a.totalVisits)
      .slice(0, limit)

    const totalPages = pages.filter((p) => p.published).length
    const totalVisits = Array.from(visitsTotalByPage.values()).reduce((a, b) => a + b, 0)
    const averageAccess = totalPages > 0 ? totalVisits / totalPages : 0

    return {
      summary: {
        totalPages,
        totalVisits,
        averageAccess,
      },
      pages: topPages,
    }
  }

  async getLeadsOverview(ownerId: string) {
    const lists = await this.crmDb
      .selectFrom('Lists')
      .select(['id', 'name', 'description'])
      .where('ownerId', '=', ownerId)
      .execute()

    if (lists.length === 0) {
      return {
        totalFlows: 0,
        totalEngagedContacts: 0,
        averageEngagementPercentage: 0,
        lists: [],
      }
    }

    const listDetails = await Promise.all(
      lists.map(async (list) => {
        const metrics = await this.analyticsService.getValidatedEmailsMetrics(
          ownerId,
          undefined,
          list.id,
        )

        const validCount = metrics.metrics.valid.count
        const totalCount = metrics.total
        const engagementPercentage =
          totalCount > 0 ? Math.round((validCount / totalCount) * 100) : 0

        return {
          id: list.id,
          name: list.name,
          description: list.description,
          totalContacts: totalCount,
          engagementPercentage,
        }
      }),
    )

    const totalEngagedContacts = listDetails.reduce(
      (sum, item) => sum + Math.round((item.totalContacts * item.engagementPercentage) / 100),
      0,
    )

    return {
      totalFlows: lists.length,
      totalEngagedContacts,
      averageEngagementPercentage:
        listDetails.length > 0
          ? Math.round(
              listDetails.reduce((sum, item) => sum + item.engagementPercentage, 0) /
                listDetails.length,
            )
          : 0,
      lists: listDetails,
    }
  }

  //Quinta seção do dashboard
  async getFunnelsOverview(ownerId: string, projectSlug: string): Promise<FunnelsOverviewResponse> {
    const funnels = await this.apiDb
      .selectFrom('Funnels')
      .select(['id', 'name', 'description', 'startNodeId', 'imageUrl', 'active'])
      .where('projectId', '=', (eb) =>
        eb
          .selectFrom('Projects')
          .select('id')
          .where('ownerId', '=', ownerId)
          .where('slug', '=', projectSlug),
      )
      .execute()

    const activeFunnels = funnels.filter((f) => f.active)

    if (activeFunnels.length === 0) return EMPTY_FUNNELS_OVERVIEW

    const funnelIds = activeFunnels.map((f) => f.id)

    const funnelNodeRows = await this.funnelsDb
      .selectFrom('Nodes')
      .select(['id', 'funnelId', 'pageId'])
      .where('funnelId', 'in', funnelIds)
      .execute()

    const funnelNodeMap = new Map<string, { pageId: string; isStart: boolean }[]>()
    for (const node of funnelNodeRows) {
      if (!node.funnelId || !node.pageId) continue
      const funnel = funnels.find((f) => f.id === node.funnelId)
      const isStart = funnel?.startNodeId === node.pageId
      const list = funnelNodeMap.get(node.funnelId) ?? []
      list.push({ pageId: node.pageId, isStart })
      funnelNodeMap.set(node.funnelId, list)
    }

    const allPageIds = funnelNodeRows.map((n) => n.pageId!).filter(Boolean)
    if (allPageIds.length === 0) return EMPTY_FUNNELS_OVERVIEW

    const [views, leads] = await Promise.all([
      this.clickhouseDb
        .selectFrom('PageViews')
        .select((eb) => [
          'pageId',
          eb.fn.countAll().as('totalViews'),
          eb.fn.count('visitorId').distinct().$castTo<number>().as('uniqueViews'),
        ])
        .where('pageId', 'in', allPageIds)
        .groupBy('pageId')
        .execute(),

      this.crmDb
        .selectFrom('Leads')
        .select(['id', 'email', 'pageId'])
        .where('ownerId', '=', ownerId)
        .where('pageId', 'in', allPageIds)
        .execute(),
    ])

    const viewsByPage = new Map(views.map((v) => [v.pageId, Number(v.totalViews)]))

    const leadsByPage = new Map<string, string[]>()
    for (const lead of leads) {
      if (!lead.pageId) continue
      const list = leadsByPage.get(lead.pageId) ?? []
      list.push(lead.id)
      leadsByPage.set(lead.pageId, list)
    }

    const allLeadEmails = leads.map((l) => l.email)
    if (allLeadEmails.length === 0) return EMPTY_FUNNELS_OVERVIEW

    const [gatewayBuyers, buyers] = await Promise.all([
      this.paymentsDb
        .selectFrom('GatewayBuyers')
        .select(['id', 'buyerId'])
        .where('buyerId', 'in', (eb) =>
          eb.selectFrom('Buyers').select('id').where('email', 'in', allLeadEmails),
        )
        .execute(),

      this.paymentsDb
        .selectFrom('Buyers')
        .select(['id', 'leadId'])
        .where('email', 'in', allLeadEmails)
        .execute(),
    ])

    const leadIdByGatewayBuyerId = new Map<string, string>()
    for (const buyer of buyers) {
      const matchingGatewayBuyer = gatewayBuyers.find((gb) => gb.buyerId === buyer.id)
      if (matchingGatewayBuyer && buyer.leadId !== null) {
        leadIdByGatewayBuyerId.set(matchingGatewayBuyer.id, buyer.leadId)
      }
    }

    const gatewayBuyerIds = [...leadIdByGatewayBuyerId.keys()]
    let transactions: { amount: number; gatewayBuyerId: string }[] = []
    if (gatewayBuyerIds.length > 0) {
      transactions = await this.paymentsDb
        .selectFrom('Transactions')
        .select(['amount', 'gatewayBuyerId'])
        .where('status', '=', 'paid')
        .where('gatewayBuyerId', 'in', gatewayBuyerIds)
        .execute()
    }

    const totalRevenue = transactions.reduce((sum, t) => sum + Number(t.amount), 0)
    const totalAccess = views.reduce((sum, v) => sum + Number(v.totalViews), 0)
    const totalBuyers = new Set(transactions.map((t) => t.gatewayBuyerId)).size
    const averageConversion = totalAccess > 0 ? (totalBuyers / totalAccess) * 100 : 0

    const topFunnel: FunnelsOverviewResponse['topFunnel'] = this.getTopFunnel(
      activeFunnels,
      funnelNodeMap,
      leadsByPage,
      transactions,
      leadIdByGatewayBuyerId,
      viewsByPage,
    )

    return {
      totalFunnels: activeFunnels.length,
      totalRevenue,
      totalAccess,
      averageConversion,
      topFunnel,
    }
  }

  private getTopFunnel(
    activeFunnels: FunnelMetadata[],
    funnelNodeMap: Map<string, { pageId: string; isStart: boolean }[]>,
    leadsByPage: Map<string, string[]>,
    transactions: { amount: number; gatewayBuyerId: string }[],
    leadIdByGatewayBuyerId: Map<string, string>,
    viewsByPage: Map<string, number>,
  ) {
    let topFunnel: FunnelsOverviewResponse['topFunnel'] = null
    let highestRevenue = 0

    for (const funnel of activeFunnels) {
      const nodes = funnelNodeMap.get(funnel.id) ?? []
      const pageIds = nodes.map((n) => n.pageId)
      const startPageId = nodes.find((n) => n.isStart)?.pageId
      const funnelLeads = pageIds.flatMap((pid) => leadsByPage.get(pid) ?? [])

      const funnelBuyerIds = new Set(
        transactions
          .filter((t) => funnelLeads.includes(leadIdByGatewayBuyerId.get(t.gatewayBuyerId) ?? ''))
          .map((t) => t.gatewayBuyerId),
      )

      const funnelTransactions = transactions.filter((t) => funnelBuyerIds.has(t.gatewayBuyerId))

      const funnelBuyers = funnelBuyerIds.size
      const funnelRevenue = funnelTransactions.reduce((sum, t) => sum + Number(t.amount), 0) / 100
      const funnelAccess = startPageId ? (viewsByPage.get(startPageId) ?? 0) : 0
      const averageTicket = funnelBuyers > 0 ? funnelRevenue / funnelBuyers : 0
      const conversionAccessToBuyers = funnelAccess > 0 ? (funnelBuyers / funnelAccess) * 100 : 0

      if (funnelRevenue >= highestRevenue) {
        highestRevenue = funnelRevenue
        topFunnel = {
          id: funnel.id,
          name: funnel.name,
          description: funnel.description,
          imageUrl: funnel.imageUrl,
          etapas: pageIds.length,
          access: funnelAccess,
          leads: funnelLeads.length,
          buyers: funnelBuyers,
          revenue: funnelRevenue,
          averageTicket,
          conversionAccessToLeads: funnelAccess > 0 ? (funnelLeads.length / funnelAccess) * 100 : 0,
          conversionLeadsToBuyers:
            funnelLeads.length > 0 ? (funnelBuyers / funnelLeads.length) * 100 : 0,
          conversionAccessToBuyers,
        }
      }
    }

    return topFunnel
  }
}
