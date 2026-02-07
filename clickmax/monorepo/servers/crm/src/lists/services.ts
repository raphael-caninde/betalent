import { batch, batchPromises } from '@clickmax/api-utils/dist/stream.js'
import type { ApiKyselyDb } from '@clickmax/models/api'
import {
  type BasicPaginateInputSchema,
  paginate,
  paginateToLimitOffset,
} from '@clickmax/models/base'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import {
  type CrmKyselyDb,
  type CrmListFilterSchema,
  CrmQueries,
  type Lists,
} from '@clickmax/models/crm'
import { httpErrors } from '@fastify/sensible'
import type { Selectable } from 'kysely'
import { sql } from 'kysely'
import type { LeadsService } from '../leads/services.js'
import type { TagsServices } from '../tags/services.js'
import {
  type CreateListByMessageAndMetricSchema,
  type CreateListsSchema,
  type CrmListFilterWithNameIdsSchema,
  type UpdateListSchema,
  UtmKeys,
  type UtmSchema,
} from './models.js'

export class ListsService {
  constructor(
    private crmDb: CrmKyselyDb,
    private leads: LeadsService,
    private apiDb: ApiKyselyDb,
    private db: ClickmaxKyselyDb,
    private tagsService: TagsServices,
  ) {}

  async createList(data: CreateListsSchema, ownerId: string) {
    return await this.crmDb
      .insertInto('Lists')
      .returningAll()
      .values({ ...data, ownerId })
      .executeTakeFirstOrThrow()
  }

  async countLeadsByFilter(filter: CrmListFilterSchema, ownerId: string) {
    return await this.leads.countLeadsByFilter(filter, ownerId)
  }

  async getListById(listId: string, ownerId: string) {
    const list = await this.crmDb
      .selectFrom('Lists')
      .selectAll()
      .where('id', '=', listId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    const leadsCount = await this.leads.countLeadsByFilter(list.filter, ownerId)

    return {
      ...{
        ...list,
        leadsCount,
        filter: await this.appendFilterPropertiesName(list.filter),
      },
      leadsCount,
    }
  }

  async appendFilterPropertiesName(filter: CrmListFilterSchema) {
    const filterWithNameIds: CrmListFilterWithNameIdsSchema = {
      ...filter,
      tags: [],
      pages: [],
      funnels: [],
      projects: [],
    }

    const promises = []

    if (filter.tags?.length) {
      promises.push(
        this.crmDb
          .selectFrom('Tags')
          .select(['id', 'name'])
          .where('id', 'in', filter.tags)
          .execute()
          .then((result) => {
            filterWithNameIds.tags = result
          }),
      )
    }

    if (filter.pages?.length) {
      promises.push(
        this.apiDb
          .selectFrom('Pages')
          .select(['id', 'name'])
          .where('id', 'in', filter.pages)
          .execute()
          .then((result) => {
            filterWithNameIds.pages = result
          }),
      )
    }

    if (filter.funnels?.length) {
      promises.push(
        this.apiDb
          .selectFrom('Funnels')
          .select(['id', 'name'])
          .where('id', 'in', filter.funnels)
          .execute()
          .then((result) => {
            filterWithNameIds.funnels = result
          }),
      )
    }

    if (filter.projects?.length) {
      promises.push(
        this.apiDb
          .selectFrom('Projects')
          .select(['id', 'name'])
          .where('id', 'in', filter.projects)
          .execute()
          .then((result) => {
            filterWithNameIds.projects = result
          }),
      )
    }

    await Promise.all(promises)

    return filterWithNameIds
  }

  async updateList(listId: string, dto: UpdateListSchema, ownerId: string) {
    return await this.crmDb
      .updateTable('Lists')
      .returningAll()
      .set(dto)
      .where('id', '=', listId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()
  }

  private async getLeadIds(lists: Pick<Selectable<Lists>, 'filter'>[], ownerId: string) {
    const leadIdsStream = CrmQueries.streamLeadIdsInLists(this.crmDb, lists, ownerId)
    const leadIds: string[] = []

    for await (const lead of leadIdsStream) {
      leadIds.push(lead.id)
    }

    return leadIds
  }

  async batchAddLeadsToLists(
    listIds: string[],
    filter: CrmListFilterSchema | null,
    ownerId: string,
  ) {
    const LIMIT_OF_LEADS_TO_INCLUDE_IN_LIST = 5000

    const countLeads = await CrmQueries.countAllLeadsInLists(
      this.crmDb,
      filter ? [{ filter }] : [],
      ownerId,
    )

    if (countLeads > LIMIT_OF_LEADS_TO_INCLUDE_IN_LIST) {
      throw httpErrors.badRequest('Too many leads to add to lists')
    }

    if (countLeads === 0) {
      throw httpErrors.badRequest('No leads to add to lists')
    }

    const [lists, leadIds] = await Promise.all([
      this.crmDb
        .selectFrom('Lists')
        .selectAll()
        .where('ownerId', '=', ownerId)
        .where('id', 'in', listIds)
        .execute(),

      this.getLeadIds(filter ? [{ filter }] : [], ownerId),
    ])

    await this.crmDb.transaction().execute(async (tx) => {
      for await (const listsBatched of batchPromises(lists, 5)) {
        await Promise.all(
          listsBatched.map(async (list) => {
            const includes = Array.from(new Set([...(list.filter?.includes ?? []), ...leadIds]))

            return tx
              .updateTable('Lists')
              .set({
                filter: sql`jsonb_set(
            COALESCE(filter, '{}'::jsonb),
            '{includes}',
            COALESCE(filter->'includes', '[]'::jsonb) || ${JSON.stringify(includes)}::jsonb
          )`,
              })
              .where('id', '=', list.id)
              .where('ownerId', '=', ownerId)
              .executeTakeFirstOrThrow()
          }),
        )
      }
    })
  }

  async getLeadsByList(listId: string, input: BasicPaginateInputSchema, ownerId: string) {
    const { filter } = await this.crmDb
      .selectFrom('Lists')
      .select('filter')
      .where('id', '=', listId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    return this.leads.searchLeadsByFilter({ filter, ...input }, ownerId)
  }

  async getListsByLeadId(leadId: string, ownerId: string) {
    const allLists = await this.crmDb
      .selectFrom('Lists')
      .selectAll()
      .where('ownerId', '=', ownerId)
      .execute()

    const result = []

    for (const list of allLists) {
      const match = await this.leads.countLeadsByFilter(list.filter, ownerId, leadId)
      if (match > 0) result.push(list)
    }

    return result
  }

  async getListAutocompletes(ownerId: string) {
    const [tags, firstLeadDate, lastLeadDate, projects] = await Promise.all([
      this.crmDb.selectFrom('Tags').select(['id', 'name']).where('ownerId', '=', ownerId).execute(),

      // TODO: Converter essas duas queries em um union
      this.crmDb
        .selectFrom('Leads')
        .select('createdAt')
        .where('ownerId', '=', ownerId)
        .orderBy('createdAt', 'asc')
        .limit(1)
        .executeTakeFirst(),
      this.crmDb
        .selectFrom('Leads')
        .select('createdAt')
        .where('ownerId', '=', ownerId)
        .orderBy('createdAt', 'desc')
        .limit(1)
        .executeTakeFirst(),

      this.apiDb
        .selectFrom('Projects')
        .select(['id', 'name'])
        .where('ownerId', '=', ownerId)
        .execute(),
    ])

    const utm: Record<keyof typeof UtmSchema.properties, string[]> = {
      utmCampaign: [],
      utmContent: [],
      utmMedium: [],
      utmSource: [],
      utmTerm: [],
    }

    await Promise.all(
      UtmKeys.map((kind) =>
        this.crmDb
          .selectFrom(['LeadSubmissions', 'Leads'])
          .select(kind)
          .select((s) => s.fn.count(kind).as('frequency'))
          .groupBy(kind)
          .orderBy('frequency', 'desc')
          .limit(100)
          .where('Leads.ownerId', '=', ownerId)
          .whereRef('Leads.id', '=', 'LeadSubmissions.leadId')
          .execute()
          .then((r) => {
            utm[kind] = r.map((v) => v[kind]).filter(Boolean) as string[]
          }),
      ),
    )

    return {
      tags,
      projects,
      firstLeadDate: firstLeadDate?.createdAt,
      lastLeadDate: lastLeadDate?.createdAt,
      utm,
    }
  }

  async getLists(input: BasicPaginateInputSchema, ownerId: string) {
    const { limit, offset } = paginateToLimitOffset(input)

    const [lists, listsCount] = await Promise.all([
      this.crmDb
        .selectFrom('Lists')
        .selectAll()
        .where('ownerId', '=', ownerId)
        .limit(limit)
        .offset(offset)
        .orderBy('createdAt', 'desc')
        .execute(),

      this.crmDb
        .selectFrom('Lists')
        .select((s) => s.fn.countAll<number>().as('count'))
        .where('ownerId', '=', ownerId)
        .executeTakeFirstOrThrow(),
    ])

    const countMap: Record<string, number> = {}

    // TODO: Create countLeadsByFilterBatch
    await Promise.all(
      lists.map((list) =>
        this.leads.countLeadsByFilter(list.filter, ownerId).then((r) => {
          countMap[list.id] = r
        }),
      ),
    )

    type ListWithCount = (typeof lists)[0] & { leadsCount: number }

    for (const list of lists as ListWithCount[]) {
      list.leadsCount = countMap[list.id]!
    }

    return paginate(lists as ListWithCount[], listsCount.count, input.perPage)
  }

  async cloneList(listId: string, ownerId: string) {
    const list = await this.crmDb
      .selectFrom('Lists')
      .select(['name', 'description', 'filter'])
      .where('id', '=', listId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    return await this.crmDb
      .insertInto('Lists')
      .returningAll()
      .values({
        ...list,
        ownerId,
        name: `${list.name} (1)`,
      })
      .executeTakeFirstOrThrow()
  }

  async deleteListById(listId: string, ownerId: string) {
    const deleted = await this.crmDb
      .deleteFrom('Lists')
      .where('id', '=', listId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirst()

    return !!deleted
  }

  async createListByMessageAndMetric(
    ownerId: string,
    { messageId, metric, tag: tagName, name: listName }: CreateListByMessageAndMetricSchema,
  ) {
    const leadsGenerator = this.db
      .selectFrom('hermes.MessageInstances')
      .innerJoin('crm.Leads', 'crm.Leads.id', 'hermes.MessageInstances.leadId')
      .innerJoin('hermes.Messages', 'hermes.Messages.id', 'hermes.MessageInstances.messageId')
      .where('hermes.MessageInstances.messageId', '=', messageId)
      .where('hermes.Messages.ownerId', '=', ownerId)
      .where('crm.Leads.deletedAt', 'is', null)
      // Recipients (enviados)
      .$if(metric === 'recipients', (qb) =>
        qb.where('hermes.MessageInstances.sentAt', 'is not', null),
      )
      // Opened (visualizados)
      .$if(metric === 'opened', (qb) =>
        qb.where('hermes.MessageInstances.visualizedAt', 'is not', null),
      )
      // Not opened (enviados mas não visualizados)
      .$if(metric === 'notOpened', (qb) =>
        qb
          .where('hermes.MessageInstances.sentAt', 'is not', null)
          .where('hermes.MessageInstances.visualizedAt', 'is', null),
      )
      // Clicked (clicados)
      .$if(metric === 'clicked', (qb) =>
        qb.where('hermes.MessageInstances.clickedAt', 'is not', null),
      )
      // Not clicked (visualizados mas não clicados)
      .$if(metric === 'notClicked', (qb) =>
        qb
          .where('hermes.MessageInstances.visualizedAt', 'is not', null)
          .where('hermes.MessageInstances.clickedAt', 'is', null),
      )
      // Failures (falhas de email)
      .$if(metric === 'failures', (qb) =>
        qb.where('hermes.MessageInstances.emailFailedStatus', 'is not', null),
      )
      .select('crm.Leads.id')
      .distinctOn('crm.Leads.id')
      .stream()

    return await this.db.transaction().execute(async (tx) => {
      const tag = await this.tagsService.createTag({ name: tagName }, ownerId, tx)

      for await (const leads of batch(leadsGenerator, 5000)) {
        const appliedTagsValues = leads.map((lead) => ({
          leadId: lead.id,
          tagId: tag.id,
        }))
        await tx
          .insertInto('crm.AppliedTags')
          .values(appliedTagsValues)
          .onConflict((eb) => eb.doNothing())
          .execute()
      }

      const list = await this.createList(
        {
          name: listName,
          favorite: false,
          description: '',
          filter: {
            tags: [tag.id],
          },
        },
        ownerId,
      )

      return { listId: list.id }
    })
  }
}
