import { paginate, paginateToLimitOffset } from '@clickmax/models/base'
import type { ClickmaxDb, ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { FastifyBaseLogger } from 'fastify'
import type { Transaction } from 'kysely'
import type { CrmDispatcher } from '../events/plugin.js'
import { definedInProd } from '../util/assert.js'
import type { CreateTagsSchema, ListTagsByFilterSchema, UpdateTagsSchema } from './models.js'

export class TagsServices {
  constructor(
    private db: ClickmaxKyselyDb,
    private crmDb: CrmKyselyDb,
    private dispatcher = definedInProd<CrmDispatcher>('dispatcher'),
  ) {}

  async getTag(uuid: string, ownerId: string) {
    return await this.crmDb
      .selectFrom('Tags')
      .selectAll()
      .where('id', '=', uuid)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()
  }

  async updateTag(uuid: string, dto: UpdateTagsSchema, ownerId: string) {
    return await this.crmDb
      .updateTable('Tags')
      .returningAll()
      .set(dto)
      .where('id', '=', uuid)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()
  }

  async listTags(ownerId: string) {
    return await this.crmDb
      .selectFrom('Tags')
      .selectAll()
      .where('ownerId', '=', ownerId)
      .orderBy('name')
      .execute()
  }

  async listTagsFilter(ownerId: string, filter: ListTagsByFilterSchema) {
    const { limit, offset } = paginateToLimitOffset(filter)

    const [tableCount, leads] = await Promise.all([
      this.crmDb
        .selectFrom('Tags')
        .select((s) => s.fn.countAll<number>().as('count'))
        .where('ownerId', '=', ownerId)
        .executeTakeFirstOrThrow()
        .then((c) => Number(c.count)),
      this.crmDb
        .selectFrom('Tags')
        .selectAll()
        .$if(!!filter.name, (qb) => qb.where('name', 'ilike', `%${filter.name}%`))
        .where('ownerId', '=', ownerId)
        .limit(limit)
        .offset(offset)
        .orderBy('name')
        .execute(),
    ])

    return paginate(leads, tableCount, filter.perPage)
  }

  async createTag(dto: CreateTagsSchema, ownerId: string, trx?: Transaction<ClickmaxDb>) {
    return await (trx || this.db)
      .insertInto('crm.Tags')
      .returningAll()
      .values({
        ...dto,
        ownerId,
      })
      .executeTakeFirstOrThrow()
  }

  async deleteTag(uuid: string, ownerId: string) {
    const deleted = await this.crmDb
      .deleteFrom('Tags')
      .where('id', '=', uuid)
      .where('ownerId', '=', ownerId)
      .returningAll()
      .executeTakeFirst()

    return !!deleted
  }

  async cloneTag(uuid: string, ownerId: string) {
    const tag = await this.crmDb
      .selectFrom('Tags')
      .select(['name', 'system', 'color'])
      .where('id', '=', uuid)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    return await this.crmDb
      .insertInto('Tags')
      .returningAll()
      .values({
        ...tag,
        ownerId,
        name: `${tag.name} (1)`,
      })
      .executeTakeFirstOrThrow()
  }

  async deleteTagFromLeads(leadIds: string[], tagId: string, log?: FastifyBaseLogger) {
    const deleted = await this.crmDb
      .with('DeletedTags', (qb) =>
        qb
          .deleteFrom('AppliedTags')
          .where(
            'leadId',
            'in',
            leadIds.map((id) => id),
          )
          .where('tagId', '=', tagId)
          .returningAll(),
      )
      .selectFrom('DeletedTags')
      .innerJoin('Leads', 'Leads.id', 'DeletedTags.leadId')
      .innerJoin('Tags', 'Tags.id', 'DeletedTags.tagId')
      .select(['Leads.id as leadId', 'Tags.id as tagId'])
      .execute()

    if (deleted.length !== 0) {
      for (const { leadId, tagId } of deleted) {
        void this.dispatcher?.dispatch(
          'crm.tag.lead.remove.v1',
          { leadId, tagId: [tagId] },
          { logger: log },
        )
      }
    }

    return {
      deleted: deleted.length,
    }
  }

  async deleteTagsFromLead(leadId: string, tagIds: string[], log?: FastifyBaseLogger) {
    const deleted = await this.crmDb
      .with('DeletedTags', (qb) =>
        qb
          .deleteFrom('AppliedTags')
          .where('leadId', '=', leadId)
          .where(
            'tagId',
            'in',
            tagIds.map((id) => id),
          )
          .returningAll(),
      )
      .selectFrom('DeletedTags')
      .innerJoin('Leads', 'Leads.id', 'DeletedTags.leadId')
      .innerJoin('Tags', 'Tags.id', 'DeletedTags.tagId')
      .select(['Leads.id as leadId', 'Tags.id as tagId'])
      .execute()

    if (deleted.length !== 0) {
      for (const { tagId, leadId } of deleted) {
        void this.dispatcher?.dispatch(
          'crm.tag.lead.remove.v1',
          { leadId, tagId: [tagId] },
          { logger: log },
        )
      }
    }

    return {
      deleted: deleted.length,
    }
  }

  async batchApplyTagsToLeads(leadIds: string[], tagIds: string[], log?: FastifyBaseLogger) {
    // TODO: Optimize this
    // Op 1 - Delete Batch e depois Insert Batch
    // Op 2 - Fazer um insert com um select que filtra os leads que já tem a tag aplicada
    // Op 3 - Fazer um insert ignorando os leads que já tem a tag aplicada e segurando o catch

    // Escolhi iterar sobre as tags pela probabilidade de ter menos tags do que leads
    let applied = 0
    for (const tagId of tagIds) {
      const response = await this.applyTagToLeads(leadIds, tagId, log)
      applied += response.applied
    }
    return { applied }
  }

  async applyTagToLeads(leadIds: string[], tagId: string, log?: FastifyBaseLogger) {
    const alreadyApplied = await this.crmDb
      .selectFrom('AppliedTags')
      .select('leadId')
      .where('tagId', '=', tagId)
      .where('leadId', 'in', leadIds)
      .execute()

    // Remove leads that already have the tag applied
    const nonTaggedLeads = leadIds.filter((id) => !alreadyApplied.some((tag) => tag.leadId === id))

    if (nonTaggedLeads.length !== 0) {
      const [, leads] = await Promise.all([
        this.crmDb
          .insertInto('AppliedTags')
          .values(nonTaggedLeads.map((id) => ({ leadId: id, tagId })))
          .execute(),

        this.crmDb
          .selectFrom('Leads')
          .select(['id as leadId'])
          .where('id', 'in', nonTaggedLeads)
          .execute(),
      ])

      for (const { leadId } of leads) {
        void this.dispatcher?.dispatch(
          'crm.tag.lead.apply.v1',
          { leadId, tagId: [tagId] },
          { logger: log },
        )
      }
    }

    return {
      applied: nonTaggedLeads.length,
    }
  }

  async applyTagsToLead(leadId: string, tagIds: string[], log?: FastifyBaseLogger) {
    const alreadyApplied = await this.crmDb
      .selectFrom('AppliedTags')
      .select('tagId')
      .where('leadId', '=', leadId)
      .where('tagId', 'in', tagIds)
      .execute()

    // Remove tags that are already applied
    const nonTaggedLeads = tagIds.filter((id) => !alreadyApplied.some((tag) => tag.tagId === id))

    if (nonTaggedLeads.length !== 0) {
      const [, tags] = await Promise.all([
        this.crmDb
          .insertInto('AppliedTags')
          .values(nonTaggedLeads.map((tagId) => ({ leadId, tagId })))
          .execute(),

        this.crmDb
          .selectFrom('Tags')
          .select(['id as tagId', 'name', 'color'])
          .where(
            'id',
            'in',
            nonTaggedLeads.map((tagId) => tagId),
          )
          .execute(),
      ])

      for (const { tagId } of tags) {
        void this.dispatcher?.dispatch(
          'crm.tag.lead.apply.v1',
          { leadId, tagId: [tagId] },
          { logger: log },
        )
      }
    }

    return {
      applied: nonTaggedLeads.length,
    }
  }

  async getOrCreateTags(ownerId: string, tagNames: string[]) {
    const uniqueTagNames = tagNames.filter((tag, index, array) => array.indexOf(tag) === index)

    const existingTags = await this.crmDb
      .selectFrom('Tags')
      .select(['id', 'name', 'color'])
      .where('ownerId', '=', ownerId)
      .where('name', 'in', uniqueTagNames)
      .execute()

    const existingTagNames = new Set(existingTags.map((t) => t.name))
    const tagsToCreate = uniqueTagNames.filter((name) => !existingTagNames.has(name))

    if (tagsToCreate.length) {
      const newTags = await this.crmDb
        .insertInto('Tags')
        .values(
          tagsToCreate.map((name) => ({
            name,
            ownerId,
          })),
        )
        .returning(['id', 'name', 'color'])
        .execute()

      return [...existingTags, ...newTags]
    }

    return existingTags
  }
}
