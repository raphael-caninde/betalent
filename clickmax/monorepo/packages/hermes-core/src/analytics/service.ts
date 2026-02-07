import { StreamUtils } from '@clickmax/api-utils'
import { CMConstants } from '@clickmax/constants'
import { type CrmKyselyDb, CrmQueries } from '@clickmax/models/crm'
import type {
  HermesKyselyDb,
  MessageInstanceStatus,
  MessagePlatform,
} from '@clickmax/models/hermes'
import { sql } from 'kysely'
import type {
  LeadOpenedMessageCountRow,
  LeadOpenedMessageCountRowSchema,
  MessageCountRow,
  MessageMetricsOutputSchema,
  MetrifyMessagesFilterSchema,
} from './models.js'

export class AnalyticsService {
  constructor(
    private readonly hermesDb: HermesKyselyDb,
    private readonly crmDb: CrmKyselyDb,
  ) {}

  metrifyMessagesByLeads<G extends boolean>(
    ownerId: string,
    filter: MetrifyMessagesFilterSchema,
    groupByLead: G,
    leadIds?: string[],
  ): AsyncIterableIterator<MessageCountRow<G>> {
    return this.hermesDb
      .selectFrom('MessageInstances')
      .innerJoin('Messages', 'Messages.id', 'MessageInstances.messageId')
      .select([
        'Messages.platform',
        'MessageInstances.status',
        'MessageInstances.emailFailedStatus',
        (eb) => eb.fn.countAll().as('count'),
      ])
      .groupBy([
        'Messages.platform',
        'MessageInstances.status',
        'MessageInstances.emailFailedStatus',
      ])
      .$if(groupByLead, (qb) =>
        qb.groupBy('MessageInstances.leadId').select('MessageInstances.leadId'),
      )
      .where('ownerId', '=', ownerId)
      .$if(!!filter.platform, (qb) => qb.where('Messages.platform', '=', filter.platform!))
      .$if(!!leadIds?.length, (qb) => qb.where('leadId', 'in', leadIds!))
      .$if(!!filter.status, (qb) => qb.where('MessageInstances.status', '=', filter.status!))
      .$if(!!filter && !!filter.startDate, (qb) =>
        qb.where('MessageInstances.queuedAt', '>=', filter!.startDate!),
      )
      .$if(!!filter && !!filter.endDate, (qb) =>
        qb.where('MessageInstances.queuedAt', '<=', filter!.endDate!),
      )
      .$castTo<MessageCountRow<G>>()
      .stream()
  }

  async *metrifyMessagesByLists<G extends boolean>(
    ownerId: string,
    listIds: string[],
    filter: MetrifyMessagesFilterSchema,
    groupByLead: G,
  ): AsyncGenerator<MessageCountRow<G>, void, void> {
    const lists = await this.crmDb
      .selectFrom('Lists')
      .select('filter')
      .where('id', 'in', listIds)
      .execute()

    const stream = CrmQueries.streamLeadIdsInLists(this.crmDb, lists, ownerId)

    for await (const leadIds of StreamUtils.batch(
      StreamUtils.mapId(stream),
      CMConstants.Db.getBatchColumnsInsert(4),
    )) {
      yield* await this.metrifyMessagesByLeads(ownerId, filter, groupByLead, leadIds)
    }
  }

  async groupMessagesMetrics<G extends boolean>(
    stream: AsyncIterableIterator<MessageCountRow<G>, void, void> | MessageCountRow<G>[],
    groupByLead: G,
  ): Promise<
    G extends true ? Record<string, MessageMetricsOutputSchema> : MessageMetricsOutputSchema
  > {
    const root = {} as G extends true
      ? Record<string, MessageMetricsOutputSchema>
      : MessageMetricsOutputSchema

    for await (const row of stream) {
      const count = Number(row.count)

      //@ts-expect-error - `row.leadId` is not always defined
      const result: MessageMetricsOutputSchema = groupByLead ? (root[row.leadId] ??= {}) : root
      const platform = (result[row.platform] ??= { total: 0 })
      const status = (platform[row.status] ??= { count: 0, rate: 0 })

      if (row.emailFailedStatus) {
        const emailStatus = (platform[row.emailFailedStatus!] ??= { count: 0, rate: 0 })
        emailStatus.count += count
      }

      platform.total += count
      status.count += count
    }

    if (groupByLead) {
      for (const leadId in root) {
        this.#calculateRateMessageMetrics(root[leadId]!)
      }
    } else {
      this.#calculateRateMessageMetrics(root)
    }

    return root
  }

  #calculateRateMessageMetrics(data: MessageMetricsOutputSchema) {
    for (const platform of Object.keys(data) as MessagePlatform[]) {
      for (const status of Object.keys(data[platform]!) as (MessageInstanceStatus | 'total')[]) {
        if (status === 'total') continue

        data[platform]![status]!.rate =
          data[platform]![status]!.count / (data[platform]!.total || 1)
      }
    }
  }

  async countLeadsOpenedLastNMessagesByLeads(
    ownerId: string,
    platform: MessagePlatform,
    n: number,
    leadIds?: string[],
  ): Promise<LeadOpenedMessageCountRow[]> {
    const filter = leadIds?.length
      ? sql`lead_id IN (${sql.join(leadIds)}) AND owner_id = ${ownerId}`
      : sql`owner_id = ${ownerId}`

    const query = sql<{
      total: string | number | bigint
      engaged: string | number | bigint
    }> /* sql */` 
        WITH last_n_messages AS (
          SELECT
            lead_id,
            visualized_at,
            ROW_NUMBER() OVER (
              PARTITION BY lead_id
              ORDER BY
                COALESCE(visualized_at, delivered_at, sent_at) DESC
            ) AS row_number
          FROM
            "MessageInstances"
          INNER JOIN
            "Messages" ON "Messages".id = "MessageInstances".message_id
          WHERE
            platform = ${platform}
            AND ${filter}
            AND sent_at IS NOT NULL
            -- TODO: Failed at ainda é considerado no bounce.
            -- AND failed_at IS NULL
        ),
        qualified_leads AS (
          SELECT
            lead_id
          FROM
            last_n_messages
          WHERE
            row_number <= ${n}
            AND visualized_at IS NOT NULL
          GROUP BY
            lead_id
          HAVING
            COUNT(visualized_at) >= 1
        )
        SELECT
          (
            SELECT
              COUNT(DISTINCT lead_id)
            FROM
              "MessageInstances"
            INNER JOIN
              "Messages" ON "Messages".id = "MessageInstances".message_id
            WHERE
              platform = ${platform}
              AND ${filter}
          ) AS total,
          (
            SELECT
              COUNT(*)
            FROM
              qualified_leads
          ) AS engaged;
      `
    const result = await query.execute(this.hermesDb)
    return result.rows
  }

  async *countLeadsOpenedLastNMessagesByLists(
    ownerId: string,
    platform: MessagePlatform,
    n: number,
    listIds: string[],
  ): AsyncGenerator<LeadOpenedMessageCountRow, void, void> {
    const lists = await this.crmDb
      .selectFrom('Lists')
      .select('filter')
      .where('id', 'in', listIds)
      .execute()

    const stream = CrmQueries.streamLeadIdsInLists(this.crmDb, lists, ownerId)

    for await (const leadIds of StreamUtils.batch(
      StreamUtils.mapId(stream),
      CMConstants.Db.getBatchColumnsInsert(4),
    )) {
      yield* await this.countLeadsOpenedLastNMessagesByLeads(ownerId, platform, n, leadIds)
    }
  }

  async groupLeadsOpenedLastNMessages(
    stream:
      | AsyncIterableIterator<LeadOpenedMessageCountRow, void, void>
      | LeadOpenedMessageCountRow[],
  ): Promise<LeadOpenedMessageCountRowSchema> {
    let total = 0
    let engaged = 0

    for await (const row of stream) {
      total += Number(row.total)
      engaged += Number(row.engaged)
    }

    return {
      total,
      engaged,
      rate: total ? engaged / total : 0,
    }
  }

  public async loadMessageMetricsPreviewByListIds(
    ownerId: string,
    listIds: string[],
    filter: MetrifyMessagesFilterSchema,
  ): Promise<Record<string, MessageMetricsOutputSchema>> {
    const items: Record<string, MessageMetricsOutputSchema> = {}

    await Promise.all(
      listIds.map(async (listId) => {
        items[listId] = await this.groupMessagesMetrics(
          this.metrifyMessagesByLists(ownerId, [listId], filter, false),
          false,
        )
      }),
    )

    return items
  }
}
