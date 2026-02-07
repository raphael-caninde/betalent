import assert from 'node:assert'
import { randomUUID } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { shortenId } from '@clickmax/api-utils'
import type { CrmLeadCreateV1, CrmLeadUpsertV2 } from '@clickmax/crm-events'
import type { Addresses, ApiKyselyDb } from '@clickmax/models/api'
import {
  type BasicPaginateInputSchema,
  paginate,
  paginateToLimitOffset,
} from '@clickmax/models/base'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import {
  type CrmDb,
  type CrmKyselyDb,
  type CrmListFilterSchema,
  CrmQueries,
  CrmQueriesV2,
  type Leads,
  type LeadsOrderBy,
} from '@clickmax/models/crm'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { FastifyQueues } from '@clickmax/queues'
import { httpErrors } from '@fastify/sensible'
import type { Static } from '@sinclair/typebox'
import { parse } from 'csv-parse'
import type { FastifyBaseLogger } from 'fastify'
import { type Insertable, type Selectable, sql, type Transaction } from 'kysely'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import type { CrmDispatcher } from '../events/plugin.js'
import type { TagsServices } from '../tags/services.js'
import { definedInProd } from '../util/assert.js'
import { csvCell } from '../util/csv-parse.js'
import { getValidDateOrNow } from '../util/date.js'
import { AjvInstance } from '../util/validate.js'
import { zeroBounceValidateOne } from '../util/zerobounce.js'
import {
  type CreateKanbanSettingsSchema,
  type CreateLeadManualSchema,
  type CreateLeadWithIngestTokenSchema,
  type CreateManyLeadsManuallyWithTagNamesSchema,
  type GetOrCreateLeadManualWithTagNamesSchema,
  type HasUtmSchema,
  type ImportLeadCsvOutputSchema,
  LeadsToImportSchemaValidator,
  type ListLeadsWithKanbanGroupedByTagsOutputSchema,
  type ListLeadsWithKanbanSchema,
  type SearchLeadsArchivedSchema,
  type SearchLeadsByFilterSchema,
  type SetTagsOnKanbanSettingsSchema,
  type TurnKanbanSettingIntoMainSchema,
  type UpdateKanbanSettingsSchema,
  type UpdateLeadSchema,
} from './models.js'

export class LeadsService {
  constructor(
    private db: ClickmaxKyselyDb,
    private crmDb: CrmKyselyDb,
    private apiDb: ApiKyselyDb,
    private tagsServices: TagsServices,
    private paymentsDb: PaymentsKyselyDb,
    private productsDb: ProductsKyselyDb,
    private queues = definedInProd<FastifyQueues>('queues'),
    private dispatcher = definedInProd<CrmDispatcher>('dispatcher'),
  ) {}

  async manualValidationLeadEmail(leadId: string, ownerId: string) {
    const lead = await this.getLeadById(leadId, ownerId)
    if (!lead.email) {
      throw httpErrors.badRequest('Lead does not have an email')
    }

    if (lead.emailStatus === 'valid') {
      throw httpErrors.badRequest('Lead email is already validated')
    }

    const result = await zeroBounceValidateOne(lead.email)

    await this.crmDb
      .updateTable('Leads')
      .where('id', '=', leadId)
      .where('ownerId', '=', ownerId)
      .set({
        emailValidatedAt: new Date(),
        emailStatus: result.status === 'valid' ? 'valid' : 'invalid',
        emailInvalidReason:
          result.status === 'valid' ? null : `${result.status} - ${result.sub_status}`,
      })
      .execute()
  }

  async listLeadsWithKanbanGroupedByTags(dto: ListLeadsWithKanbanSchema, ownerId: string) {
    const response: ListLeadsWithKanbanGroupedByTagsOutputSchema[] = []
    let maxCountOfLeadsPerTag = 0

    const tags = await this.crmDb
      .selectFrom('Tags')
      .select(['id', 'name', 'color'])
      .where('ownerId', '=', ownerId)
      .where('id', 'in', dto.tagIds)
      .execute()

    const batch = []
    for (const tag of tags) {
      batch.push(this.listLeads({ ...dto, filter: { tags: [tag.id] } }, ownerId))
    }
    const paginatedLeads = await Promise.all(batch)

    for (const [index, leads] of paginatedLeads.entries()) {
      maxCountOfLeadsPerTag = Math.max(maxCountOfLeadsPerTag, leads.meta.countItens)

      const tag = tags[index]
      response.push({
        tagId: tag!.id,
        tagColor: tag!.color,
        tagName: tag!.name,
        totalLeads: leads.meta.countItens,
        leads: leads.data,
      })
    }

    return paginate(response, maxCountOfLeadsPerTag, dto.perPage)
  }

  async listLeads(
    { filter, paymentsFilter, orderBy, ...pagination }: SearchLeadsByFilterSchema,
    ownerId: string,
    needsTelephone = false,
    needsEmail = false,
  ) {
    const lists = filter && Object.keys(filter).length > 0 ? [{ filter }] : []

    const { limit, offset } = paginateToLimitOffset(pagination)

    for (const list of lists) {
      if (list.filter.dateRange) {
        list.filter.dateRange.from = new Date(list.filter.dateRange.from)
        list.filter.dateRange.to = new Date(list.filter.dateRange.to)
      }
    }

    // Query unificada com clickmaxDb
    const baseQuery = this.db
      .selectFrom('crm.Leads')
      .leftJoin('payments.Buyers', 'payments.Buyers.email', 'crm.Leads.email')
      .leftJoin('payments.GatewaySellers', (eb) =>
        eb.on('payments.GatewaySellers.sellerId', '=', ownerId),
      )
      .leftJoin('payments.GatewayBuyers', 'payments.GatewayBuyers.buyerId', 'payments.Buyers.id')
      .leftJoin('payments.Transactions', (eb) =>
        eb
          .onRef('payments.Transactions.gatewayBuyerId', '=', 'payments.GatewayBuyers.id')
          .onRef('payments.Transactions.gatewaySellerId', '=', 'payments.GatewaySellers.id'),
      )
      .leftJoin('payments.Sellers', 'payments.Sellers.id', 'payments.GatewaySellers.sellerId')
      .leftJoin('products.Offers', 'products.Offers.id', 'payments.Transactions.offerId')

      .where('crm.Leads.ownerId', '=', ownerId)
      .where('crm.Leads.deletedAt', 'is', null)
      .where('payments.GatewaySellers.deletedAt', 'is', null)
      .$if(!needsTelephone, (eb) => eb.where('crm.Leads.telephone', 'is not', null))
      .$if(!needsEmail, (eb) => eb.where('crm.Leads.email', 'is not', null))
      .$if(!!lists.length, (eb) =>
        eb
          .$if(CrmQueriesV2.needsLeadsSubmissionsInnerJoin(lists), (eb) =>
            eb.innerJoin('crm.LeadSubmissions', 'crm.LeadSubmissions.leadId', 'crm.Leads.id'),
          )
          .$if(
            lists.some((l) => l.filter.tags?.length),
            (eb) => eb.innerJoin('crm.AppliedTags', 'crm.AppliedTags.leadId', 'crm.Leads.id'),
          )
          .where((eb) => CrmQueriesV2.createListsFilterWhere(eb, lists)),
      )

      .$if(!!paymentsFilter, (eb) => {
        assert(paymentsFilter)
        return (
          eb
            // -------------- LAST PURCHASE DATE --------------
            .$if(!!paymentsFilter.lastPurchaseDate?.from, (q) =>
              q.where(
                'payments.Transactions.createdAt',
                '>=',
                paymentsFilter.lastPurchaseDate!.from!,
              ),
            )
            .$if(!!paymentsFilter.lastPurchaseDate?.to, (q) =>
              q.where(
                'payments.Transactions.createdAt',
                '<=',
                paymentsFilter.lastPurchaseDate!.to!,
              ),
            )

            // -------------- NUMBER OF PURCHASES --------------
            .$if(!!paymentsFilter.numberOfPurchases?.min, (q) =>
              q.having(
                (eb) =>
                  eb.fn
                    .count('payments.Transactions.id')
                    .filterWhere('payments.Transactions.status', '=', 'paid'),
                '>=',
                paymentsFilter.numberOfPurchases!.min!,
              ),
            )
            .$if(!!paymentsFilter.numberOfPurchases?.max, (q) =>
              q.having(
                (eb) =>
                  eb.fn
                    .count('payments.Transactions.id')
                    .filterWhere('payments.Transactions.status', '=', 'paid'),
                '<=',
                paymentsFilter.numberOfPurchases!.max!,
              ),
            )

            // -------------- TRANSACTION CREATED AT --------------
            .$if(!!paymentsFilter.transactionCreatedAt?.from, (q) =>
              q.where(
                'payments.Transactions.createdAt',
                '>=',
                paymentsFilter.transactionCreatedAt!.from!,
              ),
            )
            .$if(!!paymentsFilter.transactionCreatedAt?.to, (q) =>
              q.where(
                'payments.Transactions.createdAt',
                '<=',
                paymentsFilter.transactionCreatedAt!.to!,
              ),
            )

            // -------------- SUBSCRIPTION CREATED AT --------------
            .$if(!!paymentsFilter.subscriptionCreatedAt?.from, (q) =>
              q
                .leftJoin(
                  'payments.Subscriptions',
                  'payments.Subscriptions.id',
                  'payments.Transactions.subscriptionId',
                )
                .where(
                  'payments.Subscriptions.createdAt',
                  '>=',
                  paymentsFilter.subscriptionCreatedAt!.from!,
                ),
            )
            .$if(!!paymentsFilter.subscriptionCreatedAt?.to, (q) =>
              q
                .leftJoin(
                  'payments.Subscriptions',
                  'payments.Subscriptions.id',
                  'payments.Transactions.subscriptionId',
                )
                .where(
                  'payments.Subscriptions.createdAt',
                  '<=',
                  paymentsFilter.subscriptionCreatedAt!.to!,
                ),
            )

            // -------------- LAST PURCHASE VALUE --------------
            .$if(!!paymentsFilter?.lastPurchaseValue?.min, (q) =>
              q.having(
                (eb) => eb.fn.max('payments.Transactions.amount'),
                '>=',
                paymentsFilter.lastPurchaseValue!.min!,
              ),
            )
            .$if(!!paymentsFilter?.lastPurchaseValue?.max, (q) =>
              q.having(
                (eb) => eb.fn.max('payments.Transactions.amount'),
                '<=',
                paymentsFilter.lastPurchaseValue!.max!,
              ),
            )

            // -------------- AVERAGE TICKET --------------
            .$if(!!paymentsFilter.averageTicket?.min, (q) =>
              q.having(
                (eb) => eb.fn.avg('payments.Transactions.amount'),
                '>=',
                paymentsFilter.averageTicket!.min!,
              ),
            )
            .$if(!!paymentsFilter.averageTicket?.max, (q) =>
              q.having(
                (eb) => eb.fn.avg('payments.Transactions.amount'),
                '<=',
                paymentsFilter.averageTicket!.max!,
              ),
            )

            // -------------- LIFE TIME VALUE --------------
            .$if(!!paymentsFilter.lifeTimeValue?.min, (q) =>
              q.having(
                (eb) => eb.fn.sum('payments.Transactions.amount'),
                '>=',
                paymentsFilter.lifeTimeValue!.min!,
              ),
            )
            .$if(!!paymentsFilter.lifeTimeValue?.max, (q) =>
              q.having(
                (eb) => eb.fn.sum('payments.Transactions.amount'),
                '<=',
                paymentsFilter.lifeTimeValue!.max!,
              ),
            )

            // --------------- TIPO DE COMPRA --------------
            .$if(!!paymentsFilter.transactionRecurrence, (q) =>
              q
                .leftJoin(
                  'payments.Subscriptions',
                  'payments.Subscriptions.id',
                  'payments.Transactions.subscriptionId',
                )
                .leftJoin(
                  'payments.GatewayRecurrences',
                  'payments.GatewayRecurrences.id',
                  'payments.Subscriptions.gatewayRecurrenceId',
                )
                .leftJoin(
                  'payments.Recurrences',
                  'payments.Recurrences.id',
                  'payments.GatewayRecurrences.recurrenceId',
                )
                .$if(paymentsFilter.transactionRecurrence === 'OneTime', (q) =>
                  q
                    .where('payments.Recurrences.id', 'is', null)
                    .where('payments.GatewayRecurrences.id', 'is', null),
                )
                .$if(paymentsFilter.transactionRecurrence === 'Recurrent', (q) =>
                  q.where('payments.Recurrences.id', 'is not', null),
                ),
            )

            // -------------- SUBSCRIPTION STATUS --------------
            .$if(!!paymentsFilter.subscriptionStatus, (q) =>
              q
                .leftJoin(
                  'payments.Subscriptions',
                  'payments.Subscriptions.id',
                  'payments.Transactions.subscriptionId',
                )
                .where('payments.Subscriptions.status', 'in', paymentsFilter.subscriptionStatus!),
            )

            // -------------- TRANSACTION STATUS --------------
            .$if(!!paymentsFilter.transactionStatus?.length, (q) =>
              q.where('payments.Transactions.status', 'in', paymentsFilter.transactionStatus!),
            )

            // -------------- SUBSCRIPTION PLAN --------------
            .$if(!!paymentsFilter.subscriptionPlan, (q) =>
              q
                .leftJoin(
                  'payments.Subscriptions',
                  'payments.Subscriptions.id',
                  'payments.Transactions.subscriptionId',
                )
                .leftJoin(
                  'payments.GatewayRecurrences',
                  'payments.GatewayRecurrences.id',
                  'payments.Subscriptions.gatewayRecurrenceId',
                )
                .leftJoin(
                  'payments.Recurrences',
                  'payments.Recurrences.id',
                  'payments.GatewayRecurrences.recurrenceId',
                )
                .where(
                  'payments.Recurrences.interval',
                  '=',
                  Number(paymentsFilter.subscriptionPlan),
                ),
            )

            // -------------- PRODUCTS NAME --------------
            .$if(!!paymentsFilter.productName, (q) =>
              q.where('products.Offers.name', 'ilike', `%${paymentsFilter.productName}%`),
            )

            .$if(!!paymentsFilter.productIds, (q) =>
              q.where('products.Offers.id', 'in', paymentsFilter.productIds!),
            )

            .$if(!!paymentsFilter.offerIds, (q) =>
              q.where('products.Offers.id', 'in', paymentsFilter.offerIds!),
            )

            .$if(!!paymentsFilter.projectIds, (q) =>
              q
                .leftJoin('products.Products', 'products.Products.id', 'products.Offers.productId')
                .where('products.Products.projectId', 'in', paymentsFilter.projectIds!),
            )

            .$if(!!paymentsFilter.offerType, (q) =>
              q.where('products.Offers.type', '=', paymentsFilter.offerType!),
            )

            .$if(!!paymentsFilter.transactionType?.length, (q) =>
              q.where('payments.Transactions.type', 'in', paymentsFilter.transactionType!),
            )

            .$if(!!paymentsFilter.recurrenceFrequency, (q) =>
              q
                .leftJoin(
                  'payments.Subscriptions',
                  'payments.Subscriptions.id',
                  'payments.Transactions.subscriptionId',
                )
                .leftJoin(
                  'payments.GatewayRecurrences',
                  'payments.GatewayRecurrences.id',
                  'payments.Subscriptions.gatewayRecurrenceId',
                )
                .leftJoin(
                  'payments.Recurrences',
                  'payments.Recurrences.id',
                  'payments.GatewayRecurrences.recurrenceId',
                )
                .where('payments.Recurrences.frequency', '=', paymentsFilter.recurrenceFrequency!),
            )

            /// UTMS
            .$if(
              !!paymentsFilter.utm_campaign ||
                !!paymentsFilter.utm_content ||
                !!paymentsFilter.utm_medium ||
                !!paymentsFilter.utm_source ||
                !!paymentsFilter.utm_term,
              (q) =>
                q
                  .leftJoin(
                    'payments.Trackings',
                    'payments.Trackings.id',
                    'payments.Transactions.trackingId',
                  )
                  .$if(!!paymentsFilter.utm_campaign, (q) =>
                    q.where('payments.Trackings.utmCampaign', 'in', paymentsFilter.utm_campaign!),
                  )
                  .$if(!!paymentsFilter.utm_content, (q) =>
                    q.where('payments.Trackings.utmContent', 'in', paymentsFilter.utm_content!),
                  )
                  .$if(!!paymentsFilter.utm_medium, (q) =>
                    q.where('payments.Trackings.utmMedium', 'in', paymentsFilter.utm_medium!),
                  )
                  .$if(!!paymentsFilter.utm_source, (q) =>
                    q.where('payments.Trackings.utmSource', 'in', paymentsFilter.utm_source!),
                  )
                  .$if(!!paymentsFilter.utm_term, (q) =>
                    q.where('payments.Trackings.utmTerm', 'in', paymentsFilter.utm_term!),
                  ),
            )
        )
      })

    const countQuery = baseQuery.select((eb) =>
      eb.fn.count<number>('crm.Leads.id').distinct().as('count'),
    )

    const leadsQuery = baseQuery
      .select([
        'crm.Leads.id',
        'crm.Leads.name',
        'crm.Leads.email',
        'crm.Leads.telephone',
        'crm.Leads.createdAt',
        'crm.Leads.updatedAt',
        'crm.Leads.projectId',
        'crm.Leads.emailStatus',
        'crm.Leads.address',
        'crm.Leads.city',
        'crm.Leads.state',
        'crm.Leads.birthday',
        'crm.Leads.document',
      ])

      .select((eb) => [
        eb.fn
          .sum('products.Offers.originalPrice')
          .filterWhere('products.Offers.originalPrice', 'is not', null)
          .filterWhere('products.Offers.originalPrice', '!=', 0)
          .filterWhere('payments.Transactions.status', '=', 'paid')
          .$castTo<number>()
          .as('mainOfferLifetimeValue'),

        eb
          .selectFrom('payments.Transactions')
          .leftJoin('payments.Buyers', 'payments.Buyers.email', 'crm.Leads.email')
          .leftJoin('payments.GatewaySellers', (eb) =>
            eb.on('payments.GatewaySellers.sellerId', '=', ownerId),
          )
          .leftJoin(
            'payments.GatewayBuyers',
            'payments.GatewayBuyers.buyerId',
            'payments.Buyers.id',
          )
          .leftJoin('payments.Sellers', 'payments.Sellers.id', 'payments.GatewaySellers.sellerId')
          .leftJoin('products.Offers as OrderBumpOffers', (joinEb) =>
            joinEb.on(
              sql`"OrderBumpOffers"."id" = ANY("payments"."Transactions"."order_bump_ids") `,
            ),
          )
          .whereRef('payments.Transactions.gatewayBuyerId', '=', 'payments.GatewayBuyers.id')
          .whereRef('payments.Transactions.gatewaySellerId', '=', 'payments.GatewaySellers.id')
          .select((subEb) => [
            subEb.fn
              .sum('OrderBumpOffers.originalPrice')
              .filterWhere('payments.Transactions.status', '=', 'paid')
              .filterWhere('OrderBumpOffers.originalPrice', 'is not', null)
              .filterWhere('OrderBumpOffers.originalPrice', '!=', 0)
              .$castTo<number>()
              .as('orderBumpLifetimeValue'),
          ])
          .as('orderBumpLifetimeValue'),

        eb.fn
          .count('payments.Transactions.id')
          .filterWhere('payments.Transactions.status', '=', 'paid')
          .$castTo<number>()
          .as('purchasesCount'),
        eb.fn
          .count('payments.Transactions.offerId')
          .distinct()
          .filterWhere('payments.Transactions.status', '=', 'paid')
          .$castTo<number>()
          .as('productsCount'),

        eb.fn
          .avg('products.Offers.originalPrice')
          .filterWhere('products.Offers.originalPrice', 'is not', null)
          .filterWhere('products.Offers.originalPrice', '!=', 0)
          .filterWhere('payments.Transactions.status', '=', 'paid')
          .$castTo<number>()
          .as('mainOfferTicketAverage'),

        eb
          .selectFrom('payments.Transactions')
          .leftJoin('payments.Buyers', 'payments.Buyers.email', 'crm.Leads.email')
          .leftJoin('payments.GatewaySellers', (eb) =>
            eb.on('payments.GatewaySellers.sellerId', '=', ownerId),
          )
          .leftJoin(
            'payments.GatewayBuyers',
            'payments.GatewayBuyers.buyerId',
            'payments.Buyers.id',
          )
          .leftJoin('payments.Sellers', 'payments.Sellers.id', 'payments.GatewaySellers.sellerId')
          .leftJoin('products.Offers as OrderBumpOffers', (joinEb) =>
            joinEb.on(
              sql`"OrderBumpOffers"."id" = ANY("payments"."Transactions"."order_bump_ids") `,
            ),
          )
          .whereRef('payments.Transactions.gatewayBuyerId', '=', 'payments.GatewayBuyers.id')
          .whereRef('payments.Transactions.gatewaySellerId', '=', 'payments.GatewaySellers.id')
          .select((subEb) => [
            subEb.fn
              .avg('OrderBumpOffers.originalPrice')
              .filterWhere('payments.Transactions.status', '=', 'paid')
              .filterWhere('OrderBumpOffers.originalPrice', 'is not', null)
              .filterWhere('OrderBumpOffers.originalPrice', '!=', 0)
              .$castTo<number>()
              .as('orderBumpTicketAverage'),
          ])
          .as('orderBumpTicketAverage'),

        eb.fn
          .max('payments.Transactions.createdAt')
          .filterWhere('products.Offers.originalPrice', 'is not', null)
          .filterWhere('products.Offers.originalPrice', '!=', 0)
          .filterWhere('payments.Transactions.status', '=', 'paid')
          .$castTo<number>()
          .as('lastBuy'),

        eb.fn
          .max('products.Offers.originalPrice')
          .filterWhere('products.Offers.originalPrice', 'is not', null)
          .filterWhere('products.Offers.originalPrice', '!=', 0)
          .filterWhere('payments.Transactions.status', '=', 'paid')
          .$castTo<number>()
          .as('lastBuyPrice'),
      ])
      .select((eb) =>
        jsonArrayFrom(
          eb
            .selectFrom('crm.AppliedTags')
            .innerJoin('crm.Tags', 'crm.Tags.id', 'crm.AppliedTags.tagId')
            .select(['crm.Tags.id', 'crm.Tags.name', 'crm.Tags.color'])
            .whereRef('crm.AppliedTags.leadId', '=', 'crm.Leads.id')
            .orderBy('crm.Tags.createdAt', 'desc'),
        ).as('tags'),
      )
      .select((eb) =>
        jsonArrayFrom(
          eb
            .selectFrom('crm.LeadSubmissions')
            .select(['utmCampaign', 'utmContent', 'utmMedium', 'utmSource', 'utmTerm'])
            .whereRef('crm.LeadSubmissions.leadId', '=', 'crm.Leads.id'),
        ).as('submissions'),
      )
      .groupBy('crm.Leads.id')
      .orderBy(CrmQueriesV2.resolveOrderByExpression(orderBy))
      .limit(limit)
      .offset(offset)

    const [tableCount, leads] = await Promise.all([
      countQuery.executeTakeFirst().then((c) => Number(c?.count ?? 0)),
      leadsQuery.execute(),
    ])

    this.db.fixInnerSnakeCase(leads, 'tags')
    this.db.fixInnerSnakeCase(leads, 'submissions')

    const leadsWithProjectName = await this.appendProjectNameArray(leads)

    const leadsTransformed = []

    for (const lead of leadsWithProjectName) {
      let parsedAddress: any = null

      if (lead.address && typeof lead.address === 'string') {
        try {
          parsedAddress = JSON.parse(lead.address)
        } catch {
          parsedAddress = null
        }
      }

      leadsTransformed.push({
        ...lead,
        ticketAverage:
          Number(lead.mainOfferTicketAverage) + (Number(lead.orderBumpTicketAverage) || 0),
        lifetimeValue:
          Number(lead.mainOfferLifetimeValue) + (Number(lead.orderBumpLifetimeValue) || 0),
        purchasesCount: Number(lead.purchasesCount),
        productsCount: Number(lead.productsCount),
        lastBuyPrice: Number(lead.lastBuyPrice),
        lastBuy: lead.lastBuy ? new Date(lead.lastBuy) : null,
        address: parsedAddress
          ? {
              ...parsedAddress,
              city: lead.city,
              state: lead.state,
            }
          : null,
      })
    }

    return paginate(leadsTransformed, tableCount, pagination.perPage)
  }

  async *generateLeadCsvStream(filter: CrmListFilterSchema, ownerId: string) {
    let stream: AsyncIterable<
      Partial<
        Selectable<
          Leads & {
            tags?: { tag_name: string }[]
            utmSource?: string | null
            utmCampaign?: string | null
            utmContent?: string | null
            utmMedium?: string | null
            utmTerm?: string | null
          }
        >
      >
    >

    // fix filter object
    if (filter && 'dateRange[from]' in filter && 'dateRange[to]' in filter) {
      const from = filter['dateRange[from]'] as string
      const to = filter['dateRange[to]'] as string

      filter.dateRange = {
        from: new Date(from),
        to: new Date(to),
      }

      filter['dateRange[from]'] = undefined
      filter['dateRange[to]'] = undefined
    }

    const includes = Array.isArray(filter.includes) ? filter.includes : []

    if (filter && Object.keys(filter).length) {
      stream = CrmQueries.streamLeadsInLists(this.crmDb, [{ filter }], ownerId, (eb) =>
        eb
          .distinctOn('Leads.id')
          .where('ownerId', '=', ownerId)
          .leftJoin('AppliedTags as applied_tags_main', 'applied_tags_main.leadId', 'Leads.id')
          .leftJoin('LeadSubmissions', 'LeadSubmissions.leadId', 'Leads.id')
          .$if(!!includes.length, (qb) => qb.where('Leads.id', 'in', includes))
          .select([
            'name',
            'email',
            'telephone',
            'Leads.createdAt',
            'LeadSubmissions.utmSource',
            'LeadSubmissions.utmCampaign',
            'LeadSubmissions.utmContent',
            'LeadSubmissions.utmMedium',
            'LeadSubmissions.utmTerm',
          ])
          .select((eb) =>
            jsonArrayFrom(
              eb
                .selectFrom('AppliedTags as at')
                .innerJoin('Tags', 'Tags.id', 'at.tagId')
                .select(['Tags.name as tag_name', 'Tags.id as tag_id'])
                .whereRef('at.leadId', '=', 'Leads.id'),
            ).as('tags'),
          ),
      )
    } else {
      stream = this.crmDb
        .selectFrom('Leads')
        .distinctOn('Leads.id')
        .leftJoin('AppliedTags', 'AppliedTags.leadId', 'Leads.id')
        .leftJoin('LeadSubmissions', 'LeadSubmissions.leadId', 'Leads.id')
        .where('ownerId', '=', ownerId)
        .select([
          'name',
          'email',
          'telephone',
          'Leads.createdAt',
          'LeadSubmissions.utmSource',
          'LeadSubmissions.utmCampaign',
          'LeadSubmissions.utmContent',
          'LeadSubmissions.utmMedium',
          'LeadSubmissions.utmTerm',
        ])
        .select((eb) =>
          jsonArrayFrom(
            eb
              .selectFrom('AppliedTags as at')
              .innerJoin('Tags', 'Tags.id', 'at.tagId')
              .select(['Tags.name as tag_name', 'Tags.id as tag_id'])
              .whereRef('at.leadId', '=', 'Leads.id'),
          ).as('tags'),
        )
        .stream()
    }

    yield 'nome,email,telefone,data,tags,utmSource,utmCampaign,utmContent,utmMedium,utmSource\n'

    for await (const lead of stream) {
      const tagList = lead.tags?.map?.((tag) => tag.tag_name).join(' | ') ?? 'Sem tags'

      yield `${
        // escapes the name if it contains a semicolon
        (lead.name?.includes(',') ? JSON.stringify(lead.name) : lead.name) || ' - '
      },${
        // cannot have semicolon
        lead.email || ' - '
      },${
        // cannot have semicolon
        lead.telephone || ' - '
      },${
        // yyyy-mm-dd
        lead.createdAt?.toISOString().split('T')[0] || ' - '
      },${
        // allTags
        tagList
      },${
        // utmSource
        lead?.utmSource || ' - '
      },${
        // utmCampaign
        lead?.utmCampaign || ' - '
      },${
        // utmContent
        lead?.utmContent || ' - '
      },${
        // utmMedium
        lead?.utmMedium || ' - '
      },${
        // utmTerm
        lead?.utmSource || ' - '
      }\n`
    }
  }

  async importLeadsCsv(filepath: string, tagIds: string[], listIds: string[], ownerId: string) {
    if (tagIds.length) {
      const existTags = await this.crmDb
        .selectFrom('Tags')
        .select('id')
        .where('ownerId', '=', ownerId)
        .where('id', 'in', tagIds)
        .execute()

      if (!existTags.length || existTags.length !== tagIds.length) {
        throw httpErrors.badRequest('Invalid tags')
      }
    }

    const output: ImportLeadCsvOutputSchema = {
      metrics: {
        total: 0,
        failedWithDuplicatedEmail: 0,
        success: 0,
        tagsApplied: 0,
      },
      validationErrors: [],
    }

    let isFirstLineExecution = true

    await this.crmDb.transaction().execute(async (trx) => {
      const batch: Insertable<Leads>[] = []
      let count = 0

      await pipeline(
        createReadStream(filepath),
        parse({
          columns: (header: string[]) => header.map((column: string) => column.toLowerCase()),
          skip_empty_lines: true,
          trim: true,
          delimiter: [',', ';'],
          relax_column_count: true,
        }),
        // Se não usar generator, esta função vira um consumer e não um
        // transform como deve ser
        async function* (source) {
          for await (const lead of source) {
            // Se for a primeira linha, verifica se as headers estão corretas
            // e interrompe o fluxo para evitar N erros de validação
            if (isFirstLineExecution) {
              isFirstLineExecution = false

              for (const header of ['nome', 'email', 'telefone', 'data']) {
                if (!Object.keys(lead ?? {}).includes(header)) {
                  throw httpErrors.badRequest('Invalid CSV file. Invalid columns.')
                }
              }
            }

            count++

            if (lead.telefone) {
              lead.telefone = String(lead.telefone).replace(/\D/g, '')
            } else lead.telefone = undefined

            if (lead.data) {
              // Sem a validação, existe um cenário onde o .toISOString() lança um TypeError
              const date = getValidDateOrNow(new Date(lead.data))
              // Se a data for maior que a data atual, usa a data atual
              const validDate = date.getTime() <= Date.now() ? date : new Date()
              lead.data = validDate.toISOString()
            } else lead.data = undefined

            lead.email = lead.email?.trim()
            const validPayload = LeadsToImportSchemaValidator(lead)

            if (!validPayload) {
              output.validationErrors.push({
                line: count,
                errorMessage: AjvInstance.errorsText(LeadsToImportSchemaValidator.errors),
              })
              continue
            }

            // Verifica se o lead já existe
            const alreadyInBatch = batch.find((l) => l.email === lead.email)
            if (alreadyInBatch) {
              output.metrics.failedWithDuplicatedEmail++
              continue
            }

            batch.push({
              id: randomUUID(), /// Necessário para aplicar as tags em batch
              name: lead.nome,
              email: lead.email,
              telephone: lead.telefone,
              createdAt: new Date(lead.data ?? Date.now()),
              visitors: [],
              ownerId,
            })

            if (batch.length === 2 ** 12 - 1) {
              const { lead, tags } = await processImportLeadCsvProcessBatch(
                batch,
                trx,
                tagIds,
                listIds,
                ownerId,
              )
              batch.length = 0
              output.metrics.success += lead
              output.metrics.tagsApplied += tags
              output.metrics.failedWithDuplicatedEmail += batch.length - lead
              // Propositalmente ignora o evento 'crm.lead.created.v1'
            }
          }
        },
      )

      if (batch.length) {
        const { lead, tags } = await processImportLeadCsvProcessBatch(
          batch,
          trx,
          tagIds,
          listIds,
          ownerId,
        )

        output.metrics.success += lead
        output.metrics.tagsApplied += tags
        output.metrics.failedWithDuplicatedEmail += batch.length - lead
        // Propositalmente ignora o evento 'crm.lead.created.v1'
      }
    })

    output.metrics.total =
      output.metrics.success +
      output.metrics.failedWithDuplicatedEmail +
      output.validationErrors.length
    return output
  }

  private async applyTagsToLead(leadId: string, tagIds: string[], log?: FastifyBaseLogger) {
    // Se o lead já tiver a tag aplicada, não aplicar novamente
    const alreadyApplied = await this.crmDb
      .selectFrom('AppliedTags')
      .select('tagId')
      .where('tagId', 'in', tagIds)
      .where('leadId', '=', leadId)
      .execute()

    const tagsPayload = tagIds
      .filter((tagId) => !alreadyApplied.some((tag) => tag.tagId === tagId))
      .map((tagId) => ({
        leadId,
        tagId,
      }))

    if (!tagsPayload.length) {
      return
    }

    const [tags] = await Promise.all([
      this.crmDb
        .selectFrom('Tags')
        .select('id as tagId')
        .where(
          'id',
          'in',
          tagsPayload.map(({ tagId }) => tagId),
        )
        .execute(),
      this.crmDb.insertInto('AppliedTags').values(tagsPayload).execute(),
    ])

    for (const { tagId } of tags) {
      void this.dispatcher?.dispatch(
        'crm.tag.lead.apply.v1',
        { leadId, tagId: [tagId] },
        { logger: log },
      )
    }
  }

  async updateLead(dto: UpdateLeadSchema, ownerId: string) {
    const options = {
      tryingToChangeEmail: dto.email !== undefined,
      emailIsDiferent: false,
    }

    // Se estiver tentando mudar o email, verifica se já existe um lead com o email
    if (options.tryingToChangeEmail) {
      const lead = await this.crmDb
        .selectFrom('Leads')
        .select(['id', 'email'])
        .where('ownerId', '=', ownerId)
        .where('email', '=', dto.email!)
        .executeTakeFirst()

      if (lead && lead.id !== dto.id) {
        throw httpErrors.conflict(lead.id)
      }

      // Se o lead não existir ou o email for diferente, marca para revalidar o email
      if (!lead || lead.email !== dto.email) {
        options.emailIsDiferent = true
      }
    }

    const shouldRevalidateEmail = options.tryingToChangeEmail && options.emailIsDiferent

    dto.email = dto.email?.trim()
    const lead = await this.crmDb
      .updateTable('Leads')
      .where('id', '=', dto.id)
      .where('ownerId', '=', ownerId)
      .returning(['id'])
      .set({
        ...dto,
        address: JSON.stringify(dto.address),
        ...(shouldRevalidateEmail && {
          emailStatus: 'pending',
          emailInvalidReason: null,
          emailValidatedAt: null,
        }),
      })
      .executeTakeFirst()

    if (!lead) {
      throw httpErrors.notFound('Lead not found')
    }

    if (shouldRevalidateEmail) {
      // Se a validação falhar não tem problemas. O cronjob eventualmente vai tentar novamente
      // por conta do emailStatus = 'pending'
      this.manualValidationLeadEmail(dto.id, ownerId).catch(() => {})
    }

    await this.dispatcher?.dispatch('crm.lead.manual.updated.v1', {
      ...dto,
      ownerId,
      leadId: lead.id,
    })

    return {
      leadId: lead.id,
    }
  }

  async createLeadManual(dto: CreateLeadManualSchema, ownerId: string, log?: FastifyBaseLogger) {
    if (!dto.email && !dto.telephone) {
      throw httpErrors.badRequest('Either email or telephone is required')
    }

    if (dto.email) {
      const alreadyExistsLead = await this.crmDb
        .selectFrom('Leads')
        .select(['id', 'telephone', 'email'])
        .where('ownerId', '=', ownerId)
        .where('email', '=', dto.email)
        .executeTakeFirst()

      if (alreadyExistsLead) {
        throw httpErrors.conflict(alreadyExistsLead.id)
      }
    }

    const page = dto.pageId
      ? await this.apiDb
          .selectFrom('Pages')
          .innerJoin('Domains', 'Pages.domainId', 'Domains.id')
          .leftJoin('Funnels', 'Funnels.id', 'Pages.funnelId')
          .select([
            'Pages.id',
            'Pages.name',
            'Pages.slug',
            'Domains.name as domain',
            'Funnels.id as funnelId',
            'Funnels.name as funnelName',
          ])
          .where('Pages.id', '=', dto.pageId)
          .executeTakeFirst()
      : undefined

    const email = dto.email?.trim()
    const lead = await this.crmDb
      .insertInto('Leads')
      .values({
        name: dto.name,
        telephone: dto.telephone,
        email,
        ownerId,
        projectId: dto.projectId,
        pageId: page?.id,
        funnelId: page?.funnelId,
        visitors: [],
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    void this.dispatcher?.dispatch('crm.lead.created.v1', {
      leadId: lead.id,
      ownerId: ownerId,
      projectId: lead.projectId || undefined,
      pageId: page?.id,
      funnelId: page?.funnelId ?? undefined,
    })

    void this.dispatcher?.dispatch('crm.lead.captured.v1', {
      leadId: lead.id,
      ownerId: ownerId,
      projectId: lead.projectId || undefined,
      pageId: page?.id,
    })

    this.queues?.webhook.add(
      'outgoingIngest',
      {
        ownerId,
        trigger: 'LEAD_CREATED',
        body: {
          pageId: page?.id,
          pageUrl: page && new URL(page.slug, `https://${page.domain}`).toString(),
          fullname: lead.name,
          email: lead.email,
          telephone: lead.telephone,
          funnelId: page?.funnelId,
          funnelName: page?.funnelName,
          pageName: page?.name,
          createdDate: new Date().toISOString(),
        },
      },
      {
        attempts: 1,
      },
    )

    if (dto.tagIds?.length) {
      await this.applyTagsToLead(lead.id, dto.tagIds, log)
    }

    return {
      leadId: lead.id,
    }
  }

  async createLeadFromIngestToken(
    data: CreateLeadWithIngestTokenSchema,
    ownerId: string,
    ingestLink?: {
      id: string
      active: boolean
    },
    cookie?: string,
  ) {
    if (ingestLink && !ingestLink.active) {
      throw httpErrors.badRequest('Ingest link is not active')
    }

    let lead = await this.crmDb
      .updateTable('Leads')
      .where('email', '=', data.email)
      .where('ownerId', '=', ownerId)
      .returning(['id', 'projectId', 'pageId', 'funnelId', 'name', 'telephone', 'email'])
      .set({
        name: data.name,
        telephone: data.telephone,
        publicIngestLinkId: ingestLink?.id,
      })
      .executeTakeFirst()

    // Tries to update first because repeat leads are common
    if (!lead) {
      if (!ingestLink) {
        throw httpErrors.badRequest('Ingest link is required when creating a new lead')
      }

      lead = await this.crmDb
        .insertInto('Leads')
        .values({
          name: data.name,
          telephone: data.telephone,
          email: data.email,
          publicIngestLinkId: ingestLink.id,
          ownerId,
          visitors: [],
        })
        .returning(['id', 'projectId', 'pageId', 'funnelId', 'name', 'telephone', 'email'])
        .executeTakeFirstOrThrow()

      void this.dispatcher?.dispatch('crm.lead.created.v1', {
        leadId: lead.id,
        ownerId: ownerId,
        projectId: lead.projectId || undefined,
        pageId: lead.pageId || undefined,
        funnelId: lead.funnelId || undefined,
      })

      void this.dispatcher?.dispatch('crm.lead.captured.v1', {
        leadId: lead.id,
        ownerId: ownerId,
        projectId: lead.projectId || undefined,
        pageId: lead.pageId || undefined,
      })

      this.queues?.webhook.add(
        'outgoingIngest',
        {
          ownerId,
          trigger: 'LEAD_CREATED',
          body: {
            pageId: lead.pageId ?? undefined,
            fullname: lead.name,
            email: lead.email,
            telephone: lead.telephone,
            funnelId: lead.funnelId ?? undefined,
            utmSource: data?.utmSource,
            utmMedium: data?.utmMedium,
            utmCampaign: data?.utmCampaign,
            utmTerm: data?.utmTerm,
            utmContent: data?.utmContent,
            createdDate: new Date().toISOString(),
          },
        },
        {
          attempts: 1,
        },
      )
    }

    // Creates a submission
    await this.crmDb
      .insertInto('LeadSubmissions')
      .values({
        leadId: lead.id,
        cookie,
        referer: data.referer,
        utmCampaign: data.utmCampaign,
        utmContent: data.utmContent,
        utmMedium: data.utmMedium,
        utmSource: data.utmSource,
        utmTerm: data.utmTerm,
      })
      .execute()

    return {
      leadId: lead.id,
    }
  }

  async updateLeadByEvent(data: Static<typeof CrmLeadUpsertV2>) {
    await this.crmDb
      .updateTable('Leads')
      .where('ownerId', '=', data.ownerId)
      .where('email', '=', data.email)
      .set({
        name: data.fullName,
        telephone: data.telephone,
        visitors: sql`array_append(visitors, ${data.visitorId})`,
        updatedAt: new Date(),
      })
      .execute()
  }

  async createLeadByEvent(data: Static<typeof CrmLeadCreateV1>) {
    let lead = await this.crmDb
      .selectFrom('Leads')
      .selectAll()
      .where('ownerId', '=', data.ownerId)
      .where('email', '=', data.email)
      .executeTakeFirst()

    if (!lead) {
      const page = data.pageId
        ? await this.apiDb
            .selectFrom('Pages')
            .innerJoin('Domains', 'Pages.domainId', 'Domains.id')
            .leftJoin('Funnels', 'Funnels.id', 'Pages.funnelId')
            .select([
              'Pages.id',
              'Pages.name',
              'Pages.slug',
              'Domains.name as domain',
              'Funnels.id as funnelId',
              'Funnels.name as funnelName',
            ])
            .where('Pages.id', '=', data.pageId)
            .executeTakeFirst()
        : undefined

      lead = await this.crmDb
        .insertInto('Leads')
        .values({
          email: data.email,
          name: data.fullName,
          telephone: data.telephone,
          pageId: page?.id,
          ownerId: data.ownerId,
          projectId: data.projectId,
          visitors: data.visitorId ? [data.visitorId] : [],
          funnelId: page?.funnelId,
          address: data?.address ? JSON.stringify(data.address) : null,
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      // emitimos o evento de criação de lead
      // apenas na primeira vez se o lead nao existir
      void this.dispatcher?.dispatch('crm.lead.created.v1', {
        leadId: lead.id,
        ownerId: data.ownerId,
        projectId: data.projectId,
        pageId: page?.id,
        funnelId: page?.funnelId ?? undefined,
      })

      this.queues?.webhook.add(
        'outgoingIngest',
        {
          ownerId: data.ownerId,
          trigger: 'LEAD_CREATED',
          body: {
            pageId: page?.id,
            pageUrl: page && new URL(page.slug, `https://${page.domain}`).toString(),
            fullname: lead.name,
            email: lead.email,
            telephone: lead.telephone,
            funnelId: page?.funnelId,
            funnelName: page?.funnelName,
            pageName: page?.name,
            utmSource: data?.utmSource,
            utmMedium: data?.utmMedium,
            utmCampaign: data?.utmCampaign,
            utmTerm: data?.utmTerm,
            utmContent: data?.utmContent,
            createdDate: new Date().toISOString(),
          },
        },
        {
          attempts: 1,
        },
      )
    }

    const hasUtm = this.hasUtm(data)
    if (hasUtm) {
      await this.crmDb
        .insertInto('LeadSubmissions')
        .values({
          leadId: lead.id,
          utmCampaign: data.utmCampaign,
          utmContent: data.utmContent,
          utmMedium: data.utmMedium,
          utmSource: data.utmSource,
          utmTerm: data.utmTerm,
        })
        .execute()
    }

    if (data.tagNames?.length) {
      await this.getOrCreateAndApplyTagsToLead(data.ownerId, lead.id, data.tagNames)
    }

    void this.dispatcher?.dispatch('crm.lead.captured.v1', {
      leadId: lead.id,
      ownerId: data.ownerId,
      projectId: data.projectId,
      pageId: data.pageId,
    })

    return {
      leadId: lead.id,
    }
  }

  async getLeadById(leadId: string, ownerId: string) {
    const lead = await this.crmDb
      .selectFrom('Leads')
      .select([
        'id',
        'name',
        'email',
        'telephone',
        'createdAt',
        'updatedAt',
        'projectId',
        'emailStatus',
        'address',
        'city',
        'state',
        'birthday',
        'document',
      ])
      .select((eb) =>
        jsonArrayFrom(
          eb
            .selectFrom('AppliedTags')
            .innerJoin('Tags', 'Tags.id', 'AppliedTags.tagId')
            .select(['Tags.id', 'Tags.name', 'Tags.color'])
            .whereRef('leadId', '=', 'Leads.id')
            .orderBy('createdAt', 'desc'),
        ).as('tags'),
      )
      .select((eb) =>
        jsonArrayFrom(
          eb
            .selectFrom('LeadSubmissions')
            .select(['utmCampaign', 'utmContent', 'utmMedium', 'utmSource', 'utmTerm'])
            .whereRef('leadId', '=', 'Leads.id'),
        ).as('submissions'),
      )
      .where('Leads.ownerId', '=', ownerId)
      .where('Leads.id', '=', leadId)
      .where('Leads.deletedAt', 'is', null)
      .orderBy('createdAt', 'desc')
      .executeTakeFirstOrThrow()

    this.crmDb.fixInnerSnakeCase(lead, 'tags')
    this.crmDb.fixInnerSnakeCase(lead, 'submissions')

    const lists = await this.getListsByLeadId(leadId, ownerId)
    const { birthday, ...rest } = await this.appendProjectName(lead)

    const parsedAddress = lead.address as Partial<Addresses> | null

    const fullAddress =
      parsedAddress &&
      typeof parsedAddress === 'object' &&
      parsedAddress.street &&
      parsedAddress.number !== undefined &&
      parsedAddress.neighborhood &&
      parsedAddress.country &&
      parsedAddress.zipCode
        ? {
            street: parsedAddress.street,
            number: parsedAddress.number ?? '',
            neighborhood: parsedAddress.neighborhood,
            country: parsedAddress.country,
            zipCode: parsedAddress.zipCode,
            complement: parsedAddress.complement ?? '',
            city: lead.city ?? parsedAddress.city ?? '',
            state: lead.state ?? parsedAddress.state ?? '',
          }
        : null

    return {
      ...rest,
      address: fullAddress,
      ...(birthday ? { birthday } : {}),
      document: lead.document ?? undefined,
      submissions: lead.submissions ?? [],
      lists,
    }
  }

  async getListsByLeadId(leadId: string, ownerId: string) {
    const allLists = await this.crmDb
      .selectFrom('Lists')
      .selectAll()
      .where('ownerId', '=', ownerId)
      .execute()

    const result = []

    for (const list of allLists) {
      const match = await this.countLeadsByFilter(list.filter, ownerId, leadId)
      if (match > 0) result.push(list)
    }

    return result
  }

  //Recupera a aba de pagamentos dos leads
  async getLeadPaymentsById(leadId: string, ownerId: string) {
    const lead = await this.crmDb
      .selectFrom('Leads')
      .select(['id', 'name', 'email'])
      .where('id', '=', leadId)
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    const transactions = await this.paymentsDb
      .selectFrom('Transactions as tr')
      .innerJoin('GatewayBuyers as gb', 'tr.gatewayBuyerId', 'gb.id')
      .innerJoin('Buyers as b', 'gb.buyerId', 'b.id')
      .innerJoin('GatewaySellers as gs', 'tr.gatewaySellerId', 'gs.id')
      .select([
        'tr.id as code',
        'tr.createdAt',
        'tr.offerId as offer',
        'tr.amount as value',
        'tr.status',
        'tr.type',
        'tr.gatewaySellerId',
        'tr.gatewayBuyerId',
      ])
      .where('b.email', '=', lead.email)
      .where('gs.sellerId', '=', ownerId)
      .orderBy('tr.createdAt', 'desc')
      .execute()

    if (!transactions.length) {
      return {
        data: {
          qtdProducts: 0,
          qtdTransactions: 0,
          LTV: 0,
          avgTicket: 0,
          products: [],
        },
      }
    }

    const offerIds = [...new Set(transactions.map((t) => t.offer))]

    const offers = await this.productsDb
      .selectFrom('Offers')
      .select(['id', 'name', 'productId', 'hash', 'originalPrice', 'isRecurrent'])
      .where('id', 'in', offerIds)
      .execute()

    const recurrenceOffers = offers.filter((o) => o.isRecurrent)
    const recurrenceMap = new Map<string, string>()

    if (recurrenceOffers.length) {
      const recurrences = await this.paymentsDb
        .selectFrom('Recurrences')
        .select(['offerId', 'frequency'])
        .where(
          'offerId',
          'in',
          recurrenceOffers.map((o) => o.id),
        )
        .execute()

      for (const rec of recurrences) {
        recurrenceMap.set(rec.offerId, rec.frequency)
      }
    }

    const productIds = [...new Set(offers.map((o) => o.productId))]

    const products = await this.productsDb
      .selectFrom('Products')
      .select(['id', 'name', 'ownerId'])
      .where('id', 'in', productIds)
      .execute()

    const offersMap = new Map(offers.map((o) => [o.id, o]))
    const productsMap = new Map(products.map((p) => [p.id, p]))

    const groupedByProduct = new Map<string, any>()

    for (const tx of transactions) {
      const offer = offersMap.get(tx.offer)
      if (!offer) continue

      const product = productsMap.get(offer.productId)
      if (!product) continue

      const recurrence = offer.isRecurrent ? (recurrenceMap.get(offer.id) ?? null) : null

      const productEntry = groupedByProduct.get(product.id) || {
        product: {
          id: product.id,
          name: product.name,
          qtdPaidTransactions: 0,
          LTV: 0,
        },
        offerId: offer.id,
        ownerId: product.ownerId,
        transactions: [],
        isRecurrent: offer.isRecurrent,
        recurrence,
        offerPrice: offer.originalPrice,
        offerHash: offer.hash,
      }

      productEntry.transactions.push({
        code: tx.code,
        shortenCode: shortenId(tx.code),
        createdAt: tx.createdAt,
        offer: offer.id,
        offerName: offer.name,
        offerHash: offer.hash,
        offerPrice: offer.originalPrice,
        ownerId: product.ownerId,
        isRecurrent: offer.isRecurrent,
        recurrence,
        type: tx.type,
        value: tx.value,
        status: tx.status,
        commission: +(tx.value * 0.1).toFixed(2),
        statusLabel: tx.status === 'paid' ? 'Aprovada' : 'Aguardando Pagamento',
        paymentMethodIcon: tx.type ?? 'credit_card',
      })

      if (tx.status === 'paid') {
        productEntry.product.LTV += tx.value
        productEntry.product.qtdPaidTransactions += 1
      }

      groupedByProduct.set(product.id, productEntry)
    }

    const flattened = [...groupedByProduct.values()]
    const paidTxs = flattened.flatMap((p) =>
      p.transactions.filter((tx: any) => tx.status === 'paid'),
    )

    const qtdTransactions = paidTxs.length
    const LTV = paidTxs.reduce((acc, curr) => acc + curr.value, 0)
    const avgTicket = qtdTransactions > 0 ? +(LTV / qtdTransactions).toFixed(2) : 0

    return {
      data: {
        qtdProducts: flattened.length,
        qtdTransactions,
        LTV,
        avgTicket,
        products: flattened,
      },
    }
  }

  //////////

  async countLeadsByFilter(
    filter: KyselyTypes.CrmListFilter,
    ownerId: string,
    leadId?: string,
  ): Promise<number> {
    return CrmQueries.countAllLeadsInLists(this.crmDb, [{ filter }], ownerId, leadId)
  }

  async getLeadsByFilter(
    filter: KyselyTypes.CrmListFilter,
    ownerId: string,
    paginate: BasicPaginateInputSchema,
    orderBy?: LeadsOrderBy,
  ) {
    const pagination = paginateToLimitOffset(paginate)

    return CrmQueries.paginateLeadsInLists(
      this.crmDb,
      [{ filter }],
      ownerId,
      pagination.limit,
      pagination.offset,
      orderBy,
    )
  }

  streamLeadsByFilter(
    filter: KyselyTypes.CrmListFilter,
    ownerId: string,
    needsTelephone = false,
    needsEmail = false,
  ) {
    return CrmQueries.streamLeadsInLists(
      this.crmDb,
      [{ filter }],
      ownerId,
      needsTelephone || needsEmail
        ? (eb) =>
            eb
              .$if(needsTelephone, (eb) => eb.where('Leads.telephone', 'is not', null))
              .$if(needsEmail, (eb) => eb.where('Leads.email', 'is not', null))
        : undefined,
    )
  }

  async searchLeadsByFilter(
    { filter, orderBy, ...search }: SearchLeadsByFilterSchema,
    ownerId: string,
  ) {
    const [leads, count] = await Promise.all([
      this.getLeadsByFilter(filter || {}, ownerId, search, orderBy),
      this.countLeadsByFilter(filter || {}, ownerId),
    ])

    const leadsWithProjectName = await this.appendProjectNameArray(leads)

    return paginate(leadsWithProjectName, count, search.perPage)
  }

  async appendProjectNameArray<L extends { projectId: string | null }>(leads: L[]) {
    const projectNameMap = new Map<string, string>()

    for (const lead of leads) {
      if (lead.projectId !== null) {
        projectNameMap.set(lead.projectId, '')
      }
    }

    if (!projectNameMap.size) {
      return leads.map((lead) => ({
        ...lead,
        projectName: null,
      }))
    }

    const stream = await this.apiDb
      .selectFrom('Projects')
      .select(['id', 'name'])
      .where('id', 'in', [...projectNameMap.keys()])
      .execute()

    for (const project of stream) {
      projectNameMap.set(project.id, project.name)
    }

    return leads.map((lead) => ({
      ...lead,
      projectName: lead.projectId ? projectNameMap.get(lead.projectId)! : null,
    }))
  }

  async appendProjectName<L extends { projectId: string | null }>(lead: L) {
    const project = lead.projectId
      ? await this.apiDb
          .selectFrom('Projects')
          .select(['id', 'name'])
          .where('id', '=', lead.projectId)
          .executeTakeFirst()
      : undefined

    return {
      ...lead,
      projectName: project?.name || null,
    }
  }

  async getKanbanSettingsById(id: string, ownerId: string) {
    const data = await this.crmDb
      .selectFrom('KanbanSettings')
      .selectAll()
      .select((eb) =>
        jsonArrayFrom(
          eb
            .selectFrom('KanbanSettingsTags')
            .innerJoin('Tags', 'Tags.id', 'KanbanSettingsTags.tagId')
            .select(['Tags.id', 'Tags.name', 'Tags.color'])
            .whereRef('kanbanSettingsId', '=', 'KanbanSettings.id')
            .orderBy('position', 'asc'),
        ).as('tags'),
      )
      .where('id', '=', id)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    this.crmDb.fixInnerSnakeCase(data, 'tags')
    return data
  }

  async listKanbanSettings(ownerId: string) {
    const data = await this.crmDb
      .selectFrom('KanbanSettings')
      .selectAll()
      .select((eb) =>
        jsonArrayFrom(
          eb
            .selectFrom('KanbanSettingsTags')
            .innerJoin('Tags', 'Tags.id', 'KanbanSettingsTags.tagId')
            .select(['Tags.id', 'Tags.name', 'Tags.color'])
            .whereRef('kanbanSettingsId', '=', 'KanbanSettings.id')
            .orderBy('position', 'asc'),
        ).as('tags'),
      )
      .orderBy('isMain', 'desc')
      .where('ownerId', '=', ownerId)
      .execute()

    this.crmDb.fixInnerSnakeCase(data, 'tags')
    return data
  }

  async getMainKanbanSetting(ownerId: string) {
    const data = await this.crmDb
      .selectFrom('KanbanSettings')
      .selectAll()
      .select((eb) =>
        jsonArrayFrom(
          eb
            .selectFrom('KanbanSettingsTags')
            .innerJoin('Tags', 'Tags.id', 'KanbanSettingsTags.tagId')
            .select(['Tags.id', 'Tags.name', 'Tags.color'])
            .whereRef('kanbanSettingsId', '=', 'KanbanSettings.id')
            .orderBy('position', 'asc'),
        ).as('tags'),
      )
      .where('isMain', '=', true)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    this.crmDb.fixInnerSnakeCase(data, 'tags')
    return data
  }

  async createKanbanSettings(dto: CreateKanbanSettingsSchema, ownerId: string) {
    // Verifica se as tags existem, seleciona as tags fora da transaction para retornar
    const tags = await this.crmDb
      .selectFrom('Tags')
      .select(['id', 'name', 'color'])
      .where('id', 'in', dto.tags)
      .where('ownerId', '=', ownerId)
      .execute()

    return await this.crmDb.transaction().execute(async (trx) => {
      if (dto.isMain) {
        /**
         * Se a nova configuração for principal, todas as outras configurações
         * do usuário serão marcadas como não principais
         */
        await trx
          .updateTable('KanbanSettings')
          .where('ownerId', '=', ownerId)
          .set({ isMain: false })
          .execute()
      } else {
        /**
         * Se não houver nenhuma configuração principal, a nova configuração será principal
         * mesmo que o campo isMain não seja true
         */
        const hasMainSetting = await trx
          .selectFrom('KanbanSettings')
          .select((s) => s.fn.countAll<number>().as('count'))
          .where('ownerId', '=', ownerId)
          .where('isMain', '=', true)
          .executeTakeFirst()

        if (!Number(hasMainSetting?.count ?? 0)) {
          dto.isMain = true
        }
      }

      const kanbanSettings = await trx
        .insertInto('KanbanSettings')
        .values({
          isMain: dto.isMain,
          name: dto.name,
          description: dto.description,
          color: dto.color,
          ownerId,
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      const kanbanSettingsTags = dto.tags.map((tagId, position) => ({
        kanbanSettingsId: kanbanSettings.id,
        tagId,
        position,
      }))

      await trx.insertInto('KanbanSettingsTags').values(kanbanSettingsTags).execute()
      return {
        ...kanbanSettings,
        tags,
      }
    })
  }

  async turnKanbanSettingIntoMain(dto: TurnKanbanSettingIntoMainSchema, ownerId: string) {
    const kanbanSetting = await this.getKanbanSettingsById(dto.id, ownerId)

    await this.crmDb.transaction().execute(async (trx) => {
      await trx
        .updateTable('KanbanSettings')
        .where('ownerId', '=', ownerId)
        .set({ isMain: false })
        .execute()

      await trx
        .updateTable('KanbanSettings')
        .where('id', '=', kanbanSetting.id)
        .where('ownerId', '=', ownerId)
        .set({ isMain: true })
        .execute()
    })

    return true
  }

  async updateKanbanSettings(dto: UpdateKanbanSettingsSchema, ownerId: string) {
    const kanbanSetting = await this.getKanbanSettingsById(dto.id, ownerId)
    await this.crmDb
      .updateTable('KanbanSettings')
      .where('id', '=', kanbanSetting.id)
      .where('ownerId', '=', ownerId)
      .set(dto)
      .executeTakeFirst()

    return true
  }

  async setTagsOnKanbanSettings(dto: SetTagsOnKanbanSettingsSchema, ownerId: string) {
    const kanbanSetting = await this.getKanbanSettingsById(dto.id, ownerId)
    await this.crmDb.transaction().execute(async (trx) => {
      await trx
        .deleteFrom('KanbanSettingsTags')
        .where('kanbanSettingsId', '=', kanbanSetting.id)
        .execute()

      const tags = dto.tags.map((tagId, position) => ({
        kanbanSettingsId: kanbanSetting.id,
        tagId,
        position,
      }))

      await trx.insertInto('KanbanSettingsTags').values(tags).execute()
    })
    return true
  }

  async getOrCreateLeadManualWithTagNames({
    ownerId,
    tagNames,
    lead: leadData,
  }: GetOrCreateLeadManualWithTagNamesSchema) {
    let lead = await this.crmDb
      .selectFrom('Leads')
      .selectAll()
      .where('ownerId', '=', ownerId)
      .where('email', '=', leadData.email)
      .executeTakeFirst()

    if (!lead) {
      lead = await this.crmDb
        .insertInto('Leads')
        .values({
          email: leadData.email,
          name: leadData.name,
          telephone: leadData.telephone,
          ownerId: ownerId,
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      this.dispatcher?.dispatch('crm.lead.created.v1', {
        leadId: lead.id,
        ownerId,
        projectId: lead.projectId ?? undefined,
        pageId: lead.pageId ?? undefined,
        funnelId: lead.funnelId ?? undefined,
      })
    }

    const hasUtm = this.hasUtm(leadData)
    if (hasUtm) {
      await this.crmDb
        .insertInto('LeadSubmissions')
        .values({
          leadId: lead.id,
          utmCampaign: leadData.utmCampaign,
          utmContent: leadData.utmContent,
          utmMedium: leadData.utmMedium,
          utmSource: leadData.utmSource,
          utmTerm: leadData.utmTerm,
        })
        .execute()
    }

    tagNames.length && (await this.getOrCreateAndApplyTagsToLead(ownerId, lead.id, tagNames))
    return { leadId: lead.id }
  }

  async createManyLeadsManuallyWithTagNames({
    leads,
    tagNames,
    ownerId,
  }: CreateManyLeadsManuallyWithTagNamesSchema) {
    const uniqueLeads = leads.filter(
      (lead, index, array) => array.findIndex((l) => l.email === lead.email) === index,
    )

    const leadIds = []

    for (const leadData of uniqueLeads) {
      let lead = await this.crmDb
        .selectFrom('Leads')
        .selectAll()
        .where('ownerId', '=', ownerId)
        .where('email', '=', leadData.email)
        .executeTakeFirst()

      if (!lead) {
        lead = await this.crmDb
          .insertInto('Leads')
          .values({
            email: leadData.email,
            name: leadData.name,
            telephone: leadData.telephone,
            ownerId: ownerId,
          })
          .returningAll()
          .executeTakeFirstOrThrow()

        this.dispatcher?.dispatch('crm.lead.created.v1', {
          leadId: lead.id,
          ownerId,
          projectId: lead.projectId ?? undefined,
          pageId: lead.pageId ?? undefined,
          funnelId: lead.funnelId ?? undefined,
        })
      }

      const hasUtm = this.hasUtm(leadData)
      if (hasUtm) {
        await this.crmDb
          .insertInto('LeadSubmissions')
          .values({
            leadId: lead.id,
            utmCampaign: leadData.utmCampaign,
            utmContent: leadData.utmContent,
            utmMedium: leadData.utmMedium,
            utmSource: leadData.utmSource,
            utmTerm: leadData.utmTerm,
          })
          .execute()
      }

      leadIds.push(lead.id)
    }

    const tags = await this.tagsServices.getOrCreateTags(ownerId, tagNames)
    const tagIds = tags.map(({ id }) => id)

    await this.applyTagsToManyLeads(leadIds, tagIds)

    return { success: true }
  }

  private async getOrCreateAndApplyTagsToLead(ownerId: string, leadId: string, tagNames: string[]) {
    const tags = await this.tagsServices.getOrCreateTags(ownerId, tagNames)
    const tagIds = tags.map(({ id }) => id)
    await this.applyTagsToLead(leadId, tagIds)
  }

  private async applyTagsToManyLeads(leadIds: string[], tagIds: string[], log?: FastifyBaseLogger) {
    const alreadyApplied = await this.crmDb
      .selectFrom('AppliedTags')
      .select(['leadId', 'tagId'])
      .where('tagId', 'in', tagIds)
      .where('leadId', 'in', leadIds)
      .execute()

    const appliedTagsMap: Record<string, Set<string>> = {}

    for (const { leadId, tagId } of alreadyApplied) {
      appliedTagsMap[leadId] ??= new Set()
      appliedTagsMap[leadId]!.add(tagId)
    }

    const tagsPayload = leadIds.flatMap((leadId) =>
      tagIds
        .filter((tagId) => !appliedTagsMap[leadId]?.has(tagId))
        .map((tagId) => ({
          leadId,
          tagId,
        })),
    )

    if (!tagsPayload.length) {
      return
    }

    await this.crmDb.insertInto('AppliedTags').values(tagsPayload).execute()

    for (const leadId of leadIds) {
      for (const tagId of tagIds) {
        // Pular caso essa Tag já tenha sido aplicada a esse Lead
        if (appliedTagsMap[leadId]?.has(tagId)) continue

        void this.dispatcher?.dispatch(
          'crm.tag.lead.apply.v1',
          { leadId, tagId: [tagId] },
          { logger: log },
        )
      }
    }
  }

  private hasUtm({
    utmCampaign,
    utmContent,
    utmMedium,
    utmSource,
    utmTerm,
  }: Static<typeof HasUtmSchema>) {
    if (utmCampaign || utmContent || utmMedium || utmSource || utmTerm) return true
    return false
  }

  async getArchivedLeads(
    { filter, orderBy, ...pagination }: SearchLeadsArchivedSchema,
    ownerId: string,
  ) {
    const lists = filter ? [{ filter }] : []
    const { limit, offset } = paginateToLimitOffset(pagination)

    const [tableCount, leads] = await Promise.all([
      this.crmDb
        .selectFrom('Leads')
        .select((s) => s.fn.countAll<number>().as('count'))
        .where('ownerId', '=', ownerId)
        .where('deletedAt', 'is not', null)
        .$if(!!lists.length, (eb) => eb.where((eb) => CrmQueries.createListsFilterWhere(eb, lists)))
        .executeTakeFirstOrThrow()
        .then((c) => Number(c.count)),
      this.crmDb
        .selectFrom('Leads')
        .select([
          'Leads.id',
          'Leads.name',
          'Leads.email',
          'Leads.telephone',
          'Leads.createdAt',
          'Leads.projectId',
          'Leads.emailStatus',
          'Leads.deletedAt',
          'Leads.document',
        ])
        .where('ownerId', '=', ownerId)
        .where('deletedAt', 'is not', null)
        .$if(!!lists.length, (eb) => eb.where((eb) => CrmQueries.createListsFilterWhere(eb, lists)))
        .orderBy(CrmQueries.resolveOrderByExpression(orderBy))
        .limit(limit)
        .offset(offset)
        .execute(),
    ])

    return paginate(leads, tableCount, pagination.perPage)
  }

  async archiveLead(ownerId: string, leadId: string) {
    await this.crmDb
      .updateTable('Leads')
      .set({ deletedAt: new Date() })
      .where('id', '=', leadId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    return true
  }

  async unarchiveLead(ownerId: string, leadId: string) {
    await this.crmDb
      .updateTable('Leads')
      .set({ deletedAt: null })
      .where('id', '=', leadId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    return true
  }

  async *generateFullDetailedLeadsCsv(input: CrmListFilterSchema, ownerId: string) {
    yield [
      'ID',
      'Nome',
      'Email',
      'Telefone',
      'Documento',
      'Cidade',
      'Estado',
      'Endereço',
      'Data de criação',
      'Status',
      'Tags',
      'Last Buy Price',
      'Purchases Count',
      'Products Count',
      'Lifetime Value',
      'Ticket Average',
      'Last Buy Date',
    ].join(',')

    yield '\n'

    const state = {
      hasNextPage: true,
      page: 1,
      perPage: 100,
      limitOfPages: 10000,
    }

    while (state.hasNextPage) {
      const leads = await this.listLeads(
        {
          ...input,
          page: state.page,
          perPage: state.perPage,
        },
        ownerId,
      )

      if (leads.data.length === 0) {
        state.hasNextPage = false
        break
      }

      for (const lead of leads.data) {
        const row = [
          csvCell(lead.id),
          csvCell(lead.name),
          csvCell(lead.email),
          csvCell(lead.telephone),
          csvCell(lead.document),
          csvCell(lead.city),
          csvCell(lead.state),
          csvCell(lead.address),
          csvCell(lead.createdAt.toISOString()),
          csvCell(lead.emailStatus),
          csvCell(lead.tags.map((tag) => tag.name).join(' | ')),
          csvCell(lead.lastBuyPrice),
          csvCell(lead.purchasesCount),
          csvCell(lead.productsCount),
          csvCell(lead.lifetimeValue),
          csvCell(lead.ticketAverage),
          csvCell(lead.lastBuy),
        ]

        yield `${row.join(',')}\n`
      }

      if (leads.data.length < state.perPage) {
        state.hasNextPage = false
      }

      if (state.page >= state.limitOfPages) {
        state.hasNextPage = false
      }

      state.page++
    }
  }
}

async function processImportLeadCsvProcessBatch(
  batch: Insertable<Leads>[],
  trx: Transaction<CrmDb>,
  tagIds: string[],
  listIds: string[],
  ownerId: string,
) {
  const LIMIT_OF_LEADS_TO_INCLUDE_IN_LIST = 5000

  const [databaseLeads, databaseLists] = await Promise.all([
    trx
      .selectFrom('Leads')
      .select(['email'])
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .where(
        'email',
        'in',
        batch.map((lead) => lead.email!),
      )
      .execute(),
    trx
      .selectFrom('Lists')
      .where('ownerId', '=', ownerId)

      .where('id', 'in', listIds)
      .selectAll()
      .execute(),
  ])

  const emails = databaseLeads.map((lead) => lead.email!)
  const filteredBatch = batch.filter((lead) => !emails.includes(lead.email!))

  if (!filteredBatch.length) return { lead: 0, tags: 0 }

  const listsWithIncludes = databaseLists.map((list) => {
    const includes = Array.from(
      new Set([...(list?.filter?.includes ?? []), ...filteredBatch.map((lead) => lead.id!)]),
    )

    if (includes.length > LIMIT_OF_LEADS_TO_INCLUDE_IN_LIST) {
      throw httpErrors.badRequest(
        `Limit exceeded for list ${list.name}. Limit is ${LIMIT_OF_LEADS_TO_INCLUDE_IN_LIST}.`,
      )
    }

    return {
      id: list.id,
      includes,
    }
  })

  const partialLeadCreatedResult = await trx
    .insertInto('Leads')
    .values(filteredBatch)
    .onConflict((eb) => {
      return eb.columns(['email', 'ownerId']).where('deletedAt', 'is', null).doNothing()
    })
    .executeTakeFirst()

  await Promise.all(
    listsWithIncludes.map(async (list) => {
      return trx
        .updateTable('Lists')
        .set({
          filter: sql`jsonb_set(
          COALESCE(filter, '{}'::jsonb),
          '{includes}',
          COALESCE(filter->'includes', '[]'::jsonb) || ${JSON.stringify(list.includes)}::jsonb
        )`,
        })
        .where('id', '=', list.id)
        .where('ownerId', '=', ownerId)
        .execute()
    }),
  )

  if (!tagIds.length) {
    return {
      lead: Number(partialLeadCreatedResult?.numInsertedOrUpdatedRows ?? 0),
      tags: 0,
    }
  }

  const appliedTagBatch = [] as { leadId: string; tagId: string }[]

  for (const lead of filteredBatch) {
    for (const tag of tagIds) {
      appliedTagBatch.push({ leadId: lead.id!, tagId: tag })
    }
  }

  const partialTagsApplied = await trx
    .insertInto('AppliedTags')
    .values(appliedTagBatch)
    .onConflict((eb) => {
      return eb.columns(['leadId', 'tagId']).doNothing()
    })
    .executeTakeFirst()

  return {
    lead: Number(partialLeadCreatedResult?.numInsertedOrUpdatedRows ?? 0),
    tags: Number(partialTagsApplied?.numInsertedOrUpdatedRows ?? 0),
  }
}
