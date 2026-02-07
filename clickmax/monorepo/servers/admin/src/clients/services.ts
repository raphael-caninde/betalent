import type { ApiKyselyDb } from '@clickmax/models/api'

import { paginate, paginateToLimitOffset } from '@clickmax/models/base'
import type { CrmKyselyDb } from '@clickmax/models/crm'

import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { FastifyInstance } from 'fastify'
import { sql } from 'kysely'
import type { GetClientsRequest } from './models.js'

/**
 * Service for the Clients service.
 * Author: Andre von Glehn
 */
export class ClientsService {
  constructor(
    private apiDb: ApiKyselyDb,
    private paymentsDb: PaymentsKyselyDb,
    private crmDb: CrmKyselyDb,
    private productsDb: ProductsKyselyDb,
    private redis: FastifyInstance['redis'],
    private hermesDb: FastifyInstance['hermesDb'],
  ) {}

  ///////////////////////////////////////////
  async getClients(input: GetClientsRequest) {
    const { limit, offset } = paginateToLimitOffset({
      page: input.page ?? 1,
      perPage: input.perPage ?? 50,
    })

    const messagesCounts = await this.hermesDb
      .selectFrom('Messages')
      .select(['ownerId', sql<number>`count(*)`.as('totalMessages')])
      .groupBy('ownerId')
      .execute()

    const messagesMap = Object.fromEntries(
      messagesCounts.map((row) => [row.ownerId, Number(row.totalMessages)]),
    )

    const clients = await this.apiDb
      .selectFrom('Users as u')
      .leftJoin('Projects as p', (join) => join.onRef('p.ownerId', '=', 'u.id'))
      .leftJoin('Pages as pg', (join) => join.onRef('pg.projectId', '=', 'p.id'))
      .leftJoin('Funnels as f', (join) => join.onRef('f.projectId', '=', 'p.id'))
      .leftJoin('Leads as l', (join) => join.onRef('l.pageId', '=', 'pg.id'))
      .leftJoin('Sales as s', (join) => join.onRef('s.pageId', '=', 'pg.id'))
      .select((eb) => [
        eb.fn.countAll<number>().over().as('total'),
        eb.ref('u.id').as('userId'),
        eb.ref('u.firstName').as('firstName'),
        eb.ref('u.lastName').as('lastName'),
        eb.ref('u.email').as('email'),
        eb.ref('u.phone').as('phone'),
        eb.ref('u.planDuration').as('planDuration'),
        eb.ref('u.lastSeen').$castTo<string>().as('lastSeen'),
        eb.ref('u.createdAt').$castTo<string>().as('createdAt'),
        eb.ref('u.updatedAt').$castTo<string>().as('updatedAt'),
        eb.ref('u.status').$castTo<string>().as('status'),
        eb.ref('u.active').as('active'),
        eb.fn.count('pg.id').distinct().as('totalPages'),
        eb.fn.count('pg.id').distinct().filterWhere('pg.published', '=', true).as('publishedPages'),
        eb
          .case()
          .when(eb.fn.count('pg.id').distinct().filterWhere('pg.published', '=', true), '>', 0)
          .then(true)
          .else(false)
          .end()
          .as('hasPublishedPages'),
        eb.fn.count('f.id').distinct().as('totalFunnels'),
        eb.fn.count('l.id').distinct().as('totalLeads'),
        eb.fn.count('s.id').distinct().as('totalSales'),
        eb.fn.coalesce(eb.fn.sum('s.value'), eb.val(0)).as('totalSalesValue'),
        sql<number>`(select count(*) from "Domains" where "Domains"."owner_id" = "u"."id")`.as(
          'totalDomains',
        ),
      ])
      .where((eb) => eb('p.ownerId', 'is not', null))
      .$if(!!input.searchTerm, (query) =>
        query.where((eb) => {
          const searchPattern = `%${input.searchTerm!.trim()}%`

          return sql`(
            ${eb.ref('u.firstName')} COLLATE "C" ILIKE ${searchPattern} OR
            ${eb.ref('u.lastName')} COLLATE "C" ILIKE ${searchPattern} OR
            ${eb.ref('u.email')} COLLATE "C" ILIKE ${searchPattern}
          )`
        }),
      )
      .$if(input.statusFilter === 'blocked', (q) => q.where('u.status', '=', 'blocked'))
      .$if(input.statusFilter === 'non-blocked', (q) => q.where('u.status', '!=', 'blocked'))
      .$if(input.hasOwnDomain === true, (qb) =>
        qb.having((eb) => eb.ref('totalDomains' as unknown as any), '>', 0),
      )
      .$if(input.makesSales === true, (q) =>
        q.having((eb) => eb.ref('totalSales' as unknown as any), '>', 0),
      )
      .$if(input.capturesLeads === true, (q) =>
        q.having((eb) => eb.ref('totalLeads' as unknown as any), '>', 0),
      )
      .$if(input.createsPages === true, (q) =>
        q.having((eb) => eb.ref('totalPages' as unknown as any), '>', 0),
      )
      .$if(input.minRevenue !== undefined, (q) =>
        q.having((eb) =>
          eb(eb.fn.coalesce(eb.fn.sum('s.value'), eb.val(0)), '>=', input.minRevenue!),
        ),
      )
      .$if(input.maxRevenue !== undefined, (q) =>
        q.having((eb) =>
          eb(eb.fn.coalesce(eb.fn.sum('s.value'), eb.val(0)), '<=', input.maxRevenue!),
        ),
      )
      .$if(input.minContacts !== undefined, (q) =>
        q.having((eb) => eb(sql.ref('totalLeads'), '>=', input.minContacts!)),
      )
      .$if(input.maxContacts !== undefined, (q) =>
        q.having((eb) => eb(sql.ref('totalLeads'), '<=', input.maxContacts!)),
      )
      .groupBy([
        'u.id',
        'u.firstName',
        'u.lastName',
        'u.email',
        'u.phone',
        'u.planDuration',
        'u.lastSeen',
        'u.createdAt',
        'u.updatedAt',
        'u.status',
        'u.active',
      ])
      .orderBy((eb) => {
        switch (input.column) {
          case 'name':
            return eb.ref('u.firstName')
          case 'lastSeen':
            return eb.ref('u.lastSeen')
          case 'totalFunnels':
            return sql<number>`count(distinct "f"."id")`
          case 'totalLeads':
            return sql<number>`count(distinct "l"."id")`
          case 'pageViews':
            return sql<number>`count(distinct "pg"."id")`
          default:
            return eb.ref('u.lastSeen')
        }
      }, input.order ?? 'desc')
      .limit(limit)
      .offset(offset)
      .execute()

    return paginate(
      clients.map((client) => ({
        status: client.status,
        contactInfo: {
          id: client.userId,
          name: `${client.firstName} ${client.lastName}`,
          email: client.email,
          phone: client.phone ?? undefined,
          domain: {
            count: client.totalDomains,
            hasOwnDomain: client.totalDomains > 0,
          },
          lastSeen: client.lastSeen,
          createdAt: client.createdAt,
          updatedAt: client.updatedAt,
        },
        activities: {
          totalFunnels: Number(client.totalFunnels) || 0,
          totalLeads: Number(client.totalLeads) || 0,
          totalSales: Number(client.totalSales) || 0,
          totalDomains: Number(client.totalDomains) || 0,
          revenue: Number(client.totalSalesValue) || 0,
          sellingFunnels: Number(client.totalSales) || 0,
          messagesSent: messagesMap[client.userId] ?? 0,
          engagement: 0,
          pageViews: Number(client.totalPages) || 0,
        },
      })),
      clients[0]?.total ?? 0,
      input.perPage ?? 50,
    )
  }

  //////////////////////////////////////////
  async getClientDetails(clientId: string) {
    const client = await this.apiDb
      .selectFrom('Users as u')
      .leftJoin('UserInfos as ui', 'ui.ownerId', 'u.id')
      .leftJoin('Addresses as a', 'a.userId', 'u.id')
      .leftJoin('Projects as p', 'p.ownerId', 'u.id')
      .leftJoin('Pages as pg', 'pg.projectId', 'p.id')
      .leftJoin('Funnels as f', 'f.projectId', 'p.id')
      .leftJoin('Leads as l', 'l.pageId', 'pg.id')
      .leftJoin('Sales as s', 's.ownerId', 'u.id')
      .select((eb) => [
        eb.ref('u.id').as('userId'),
        eb.ref('u.firstName').as('firstName'),
        eb.ref('u.lastName').as('lastName'),
        eb.ref('u.email').as('email'),
        eb.ref('u.phone').as('phone'),
        eb.ref('ui.birthDate').$castTo<string>().as('birthDate'),

        eb
          .case()
          .when(eb.ref('a.id'), 'is', null)
          .then(eb.val('Nenhum endereço cadastrado'))
          .else(sql<string>`CONCAT(${eb.ref('a.street')}, ', ', ${eb.ref('a.number')})`)
          .end()
          .as('address'),

        eb.fn.count('f.id').distinct().as('totalFunnels'),
        eb.fn.count('l.id').distinct().as('totalLeads'),
        eb.fn.count('s.id').distinct().as('totalSales'),
        eb.fn.coalesce(eb.fn.sum('s.value'), eb.val(0)).as('totalSalesValue'),
        eb.fn.count('pg.id').distinct().as('totalPages'),
      ])
      .where('u.id', '=', clientId)
      .groupBy([
        'u.id',
        'u.firstName',
        'u.lastName',
        'u.email',
        'u.phone',
        'ui.birthDate',
        'a.id',
        'a.street',
        'a.number',
      ])
      .executeTakeFirst()

    if (!client) {
      throw new Error('Client not found')
    }

    const transactions = await this.getTransactions(clientId)
    const sales = await this.getSalesTransactions(clientId)
    const lists = await this.getClientLists(clientId)
    const tags = await this.getClientTags(clientId)

    const totalTransactionValue = transactions.reduce((sum, t) => sum + (t.value ?? 0), 0)
    const transactionCount = transactions.length
    const ltv = totalTransactionValue
    const averageTransactionValue =
      transactionCount > 0 ? totalTransactionValue / transactionCount : 0
    const revenue = sales.reduce((sum, s) => sum + (s.value ?? 0), 0)

    return {
      contactInfo: {
        name: `${client.firstName} ${client.lastName}`,
        email: client.email,
        phone: client.phone ?? undefined,
        birthDate: client.birthDate,
        address: client.address,
      },
      activities: {
        totalFunnels: Number(client.totalFunnels) || 0,
        totalLeads: Number(client.totalLeads) || 0,
        totalSales: Number(client.totalSales) || 0,
        revenue: Number(client.totalSalesValue) || 0,
        sellingFunnels: Number(client.totalSales) || 0,
        messagesSent: 0,
        engagement: 0,
        pageViews: Number(client.totalPages) || 0,
      },
      transactions,
      sales,
      insights: {
        transactionCount,
        averageTransactionValue,
        ltv,
        revenue,
      },
      lists,
      tags,
    }
  }

  async blockUsers(clientIds: string[]) {
    await this.apiDb
      .updateTable('Users')
      .set({ status: 'blocked' })
      .where('id', 'in', clientIds)
      .execute()

    await Promise.all(
      clientIds.map((clientId) => this.redis.del(`{clickmax-accounts}:user:${clientId}`)),
    )
  }

  async unblockUsers(clientIds: string[]) {
    await this.apiDb
      .updateTable('Users')
      .set({ status: 'approved' })
      .where('id', 'in', clientIds)
      .execute()

    await Promise.all(
      clientIds.map((clientId) => this.redis.del(`{clickmax-accounts}:user:${clientId}`)),
    )
  }

  private async getClientLists(clientId: string) {
    const rows = await this.crmDb
      .selectFrom('Lists')
      .select(['id', 'name', 'description', 'favorite', 'createdAt'])
      .where('ownerId', '=', clientId)
      .orderBy('createdAt', 'desc')
      .execute()

    return rows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    }))
  }
  private async getClientTags(clientId: string) {
    const rows = await this.crmDb
      .selectFrom('AppliedTags as at')
      .innerJoin('Tags as t', 't.id', 'at.tagId')
      .innerJoin('Leads as l', 'l.id', 'at.leadId')
      .select([
        'l.id as leadId',
        't.id as tagId',
        't.name as tagName',
        't.color as tagColor',
        't.system as tagSystem',
        't.createdAt as tagCreatedAt',
      ])
      .where('l.ownerId', '=', clientId)
      .execute()

    return rows.map((row) => ({
      leadId: row.leadId,
      tagId: row.tagId,
      tagName: row.tagName,
      tagSystem: row.tagSystem,
      tagColor: row.tagColor,
      tagCreatedAt: row.tagCreatedAt.toISOString(),
    }))
  }

  private async getTransactions(clientId: string): Promise<any[]> {
    const rawTransactions = await this.paymentsDb
      .selectFrom('Transactions as t')
      .leftJoin('GatewaySellers as gs', 'gs.id', 't.gatewaySellerId')
      .leftJoin('Sellers as sl', 'sl.id', 'gs.sellerId')
      .leftJoin('GatewayBuyers as gb', 'gb.id', 't.gatewayBuyerId')
      .leftJoin('Buyers as b', 'b.id', 'gb.buyerId')
      .leftJoin('Gateways as gw', (join) =>
        join.onRef('gw.id', '=', 'gs.gatewayId').onRef('gw.id', '=', 'gb.gatewayId'),
      )
      .select((eb) => [
        eb.ref('t.createdAt').$castTo<string>().as('createdAt'),
        eb.ref('t.offerId').as('offer'),
        eb.ref('t.amount').as('value'),
        eb.ref('t.status').as('status'),
        eb.ref('t.type').as('type'),
        eb.ref('gw.name').as('gateway'),
      ])
      .where('b.id', '=', clientId)
      .orderBy('t.createdAt', 'desc')
      .execute()

    const offers = await this.getOffers()
    const offerMetaMap = Object.fromEntries(
      offers.map((o) => [
        o.offerId,
        {
          offerId: o.offerId,
          offerName: o.offerName,
          productId: o.productId,
          productName: o.productName,
        },
      ]),
    )

    return rawTransactions.map((t) => {
      const offerMeta = offerMetaMap[t.offer as string] ?? {
        offerId: '',
        offerName: 'N/A',
        productId: '',
        productName: 'N/A',
      }

      return {
        createdAt: t.createdAt,
        product: offerMeta.productId || t.offer,
        productName: offerMeta.productName,
        offer: offerMeta.offerId || t.offer,
        offerName: offerMeta.offerName,
        type: t.type,
        value: Number(t.value),
        status: t.status,
        gateway: t.gateway ?? 'N/A',
      }
    })
  }

  /////////////////////////////////////////
  async getClientActivities(clientId: string, page = 1, limit = 10) {
    const leads = await this.crmDb
      .selectFrom('Leads as l')
      .select((eb) => [
        eb.ref('l.createdAt').$castTo<string>().as('date'),
        eb.ref('l.name').as('name'),
        eb.ref('l.email').as('email'),
        eb.ref('l.telephone').as('telephone'),
        eb.ref('l.status').as('status'),
      ])
      .where('l.ownerId', '=', clientId)
      .orderBy('l.createdAt', 'desc')
      .execute()

    const tags = await this.crmDb
      .selectFrom('AppliedTags as at')
      .leftJoin('Tags as t', 't.id', 'at.tagId')
      .select((eb) => [eb.ref('at.leadId').as('leadId'), eb.ref('t.name').as('tagName')])
      .where('at.leadId', 'in', (subQuery) =>
        subQuery.selectFrom('Leads as l').select('l.id').where('l.ownerId', '=', clientId),
      )
      .execute()

    const pages = await this.apiDb
      .selectFrom('Pages as pg')
      .leftJoin('Projects as p', 'p.id', 'pg.projectId')
      .select((eb) => [
        eb.ref('pg.createdAt').$castTo<string>().as('date'),
        eb.ref('pg.name').as('name'),
        eb.ref('pg.type').as('type'),
        eb.ref('pg.slug').as('slug'),
      ])
      .where('p.ownerId', '=', clientId)
      .orderBy('pg.createdAt', 'desc')
      .execute()

    const activities = [
      ...leads.map((lead) => ({
        type: 'Contato criado',
        date: lead.date,
        info: `Lead criado: ${lead.name}, Email: ${lead.email}, Phone: ${lead.telephone}, Status: ${lead.status}`,
      })),
      ...tags.map((tag) => ({
        type: 'Tag aplicada',
        date: new Date().toISOString(),
        info: `Tag aplicada: ${tag.tagName} to Lead ID: ${tag.leadId}`,
      })),
      ...pages.map((page) => ({
        type: 'Página',
        date: page.date,
        info: `Página criada: ${page.name}, Type: ${page.type}, Slug: ${page.slug}`,
      })),
    ]

    const total = activities.length
    const totalPages = Math.ceil(total / limit)
    const perPage = limit

    return {
      data: activities.slice((page - 1) * limit, page * limit),
      meta: {
        total,
        page,
        limit,
        perPage,
        totalPages,
        countPages: totalPages,
        countItens: total,
      },
    }
  }

  private async getSalesTransactions(clientId: string): Promise<any[]> {
    const transactions = await this.paymentsDb
      .selectFrom('Transactions as t')
      .innerJoin('GatewaySellers as gs', 'gs.id', 't.gatewaySellerId')
      .innerJoin('Sellers as sl', 'gs.sellerId', 'sl.id')
      .leftJoin('Gateways as g', 'gs.gatewayId', 'g.id')
      .select((eb) => [
        eb.ref('t.createdAt').$castTo<string>().as('createdAt'),
        eb.ref('t.offerId').as('offerId'),
        eb.ref('t.amount').as('value'),
        eb.ref('t.status').as('status'),
        eb.ref('t.type').as('type'),
        eb.ref('g.name').as('gateway'),
      ])
      .where((eb) => eb('sl.id', '=', clientId))
      .orderBy('t.createdAt', 'desc')
      .execute()

    if (!transactions.length) return []

    const offerIds = [...new Set(transactions.map((t) => t.offerId).filter(Boolean))]

    const offers = await this.productsDb
      .selectFrom('Offers as o')
      .innerJoin('Products as p', 'p.id', 'o.productId')
      .select([
        'o.id as offerId',
        'o.name as offerName',
        'p.name as productName',
        'p.id as productId',
      ])
      .where('o.id', 'in', offerIds)
      .execute()

    const offerMap = Object.fromEntries(
      offers.map((o) => [
        o.offerId,
        {
          offerName: o.offerName,
          productName: o.productName,
          productId: o.productId,
        },
      ]),
    )

    return transactions.map((t) => {
      const meta = offerMap[t.offerId] ?? {
        offerName: 'Desconhecido',
        productName: 'Desconhecido',
        productId: t.offerId,
      }

      return {
        createdAt: t.createdAt,
        product: meta.productId,
        productName: meta.productName,
        offer: t.offerId,
        offerName: meta.offerName,
        type: t.type,
        value: Number(t.value),
        status: t.status,
        gateway: t.gateway ?? 'N/A',
      }
    })
  }

  private async getOffers(): Promise<
    {
      offerId: string
      offerName: string
      productId: string
      productName: string
    }[]
  > {
    const offers = await this.productsDb
      .selectFrom('Offers as o')
      .innerJoin('Products as p', 'p.id', 'o.productId')
      .select([
        'o.id as offerId',
        'o.name as offerName',
        'p.id as productId',
        'p.name as productName',
      ])
      .where(() => sql`o.additional_info::jsonb != '{}'::jsonb`)
      .execute()

    return offers
  }

  ////////////////////////////////////////

  formatPhoneNumber(
    phoneObj: { number: string; areaCode: string; countryCode: string } | null,
  ): string {
    if (!phoneObj || !phoneObj.number || !phoneObj.areaCode || !phoneObj.countryCode) {
      return 'N/A'
    }

    return `+${phoneObj.countryCode}${phoneObj.areaCode}${phoneObj.number}`
  }
}
