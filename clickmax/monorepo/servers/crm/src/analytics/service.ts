import { StreamUtils } from '@clickmax/api-utils'
import { CMConstants } from '@clickmax/constants'
import { type CrmKyselyDb, CrmQueries } from '@clickmax/models/crm'
import {
  type GetValidatedEmailsMetricsFilter,
  type GetValidatedEmailsMetricsOutput,
  type UtmOutputSchema,
  UtmTagsReference,
  type ValidatedLeadCountRow,
} from './models.js'

export class AnalyticsService {
  constructor(private readonly crmDb: CrmKyselyDb) {}

  public async getUtmMetrics(ownerId: string, listId?: string) {
    const list = listId
      ? await this.crmDb
          .selectFrom('Lists')
          .where('ownerId', '=', ownerId)
          .where('id', '=', listId)
          .select('filter')
          .executeTakeFirstOrThrow()
      : undefined

    const batch = UtmTagsReference.map((tag) =>
      this.crmDb
        .selectFrom('LeadSubmissions')
        .innerJoin('Leads', 'Leads.id', 'LeadSubmissions.leadId')
        .where('ownerId', '=', ownerId)
        .$if(!!list, (eb) =>
          eb
            .where('Leads.ownerId', '=', ownerId)
            .$if(CrmQueries.needsLeadsSubmissionsInnerJoin([list!]), (eb) =>
              eb.innerJoin('LeadSubmissions', 'LeadSubmissions.leadId', 'Leads.id'),
            )
            .$if(!!list!.filter.tags?.length, (eb) =>
              eb.innerJoin('AppliedTags', 'AppliedTags.leadId', 'Leads.id'),
            )
            .where((eb) => CrmQueries.createListsFilterWhere(eb, [list!])),
        )
        .select((s) => s.fn.countAll<number>().as('count'))
        .select(tag)
        .groupBy(tag)
        .orderBy('count', 'desc')
        .execute()
        .then((result) => ({ tag, result })),
    )

    const totalLeadsSubmission = await this.crmDb
      .selectFrom('LeadSubmissions')
      .innerJoin('Leads', 'Leads.id', 'LeadSubmissions.leadId')
      .$if(!!list, (eb) =>
        eb
          .where('Leads.ownerId', '=', ownerId)
          .$if(CrmQueries.needsLeadsSubmissionsInnerJoin([list!]), (eb) =>
            eb.innerJoin('LeadSubmissions', 'LeadSubmissions.leadId', 'Leads.id'),
          )
          .$if(!!list!.filter.tags?.length, (eb) =>
            eb.innerJoin('AppliedTags', 'AppliedTags.leadId', 'Leads.id'),
          )
          .where((eb) => CrmQueries.createListsFilterWhere(eb, [list!])),
      )
      .where('ownerId', '=', ownerId)
      .select((e) => e.fn.countAll<number>().as('total'))
      .executeTakeFirstOrThrow()

    const output = {
      totalLeadsSubmission: Number(totalLeadsSubmission.total),
    } as UtmOutputSchema

    for await (const { result, tag } of batch) {
      output[tag] = result.map((utm) => ({
        value: utm[tag] as string,
        count: Number(utm.count),
        rate: Number(utm.count) / output.totalLeadsSubmission,
      }))
    }

    return output
  }

  private async metrifyValidatedEmailsMetrics(
    ownerId: string,
    filter?: GetValidatedEmailsMetricsFilter,
    leadIds?: string[],
  ) {
    const metrics = await this.crmDb
      .selectFrom('Leads')
      .select((eb) => eb.fn.countAll<number>().as('count'))
      .select('emailStatus')
      .groupBy('emailStatus')
      .where('ownerId', '=', ownerId)
      .$if(!!leadIds && leadIds.length > 0, (eb) => eb.where('id', 'in', leadIds!))
      .$if(!!filter && !!filter.startDate, (qb) =>
        qb.where('Leads.createdAt', '>=', filter!.startDate!),
      )
      .$if(!!filter && !!filter.endDate, (qb) =>
        qb.where('Leads.createdAt', '<=', filter!.endDate!),
      )
      .execute()

    return metrics
  }

  private async groupAndSumValidatedEmails(
    stream: AsyncIterableIterator<ValidatedLeadCountRow> | Array<ValidatedLeadCountRow>,
  ) {
    const result: GetValidatedEmailsMetricsOutput = {
      total: 0,
      metrics: {
        invalid: { count: 0, rate: 0 },
        valid: { count: 0, rate: 0 },
        pending: { count: 0, rate: 0 },
      },
    }

    for await (const metric of stream) {
      result.total += Number(metric.count)
      result.metrics[metric.emailStatus].count += Number(metric.count)
    }

    result.metrics.invalid.rate = result.metrics.invalid.count / result.total
    result.metrics.valid.rate = result.metrics.valid.count / result.total
    result.metrics.pending.rate = result.metrics.pending.count / result.total

    return result
  }

  private async *streamValidatedEmailsByLists(
    ownerId: string,
    listId: string,
    filter?: GetValidatedEmailsMetricsFilter,
  ) {
    const list = await this.crmDb
      .selectFrom('Lists')
      .where('ownerId', '=', ownerId)
      .where('id', '=', listId)
      .select('filter')
      .executeTakeFirstOrThrow()

    const stream = CrmQueries.streamLeadIdsInLists(this.crmDb, [list], ownerId)

    for await (const leadIds of StreamUtils.batch(
      StreamUtils.mapId(stream),
      CMConstants.Db.getBatchColumnsInsert(4),
    )) {
      yield* await this.metrifyValidatedEmailsMetrics(ownerId, filter, leadIds)
    }
  }

  public async getValidatedEmailsMetrics(
    ownerId: string,
    filter?: GetValidatedEmailsMetricsFilter,
    listId?: string,
  ) {
    const metrics = listId
      ? this.streamValidatedEmailsByLists(ownerId, listId, filter)
      : await this.metrifyValidatedEmailsMetrics(ownerId, filter)

    return this.groupAndSumValidatedEmails(metrics)
  }
}
