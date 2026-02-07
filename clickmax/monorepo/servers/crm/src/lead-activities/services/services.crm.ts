import type {
  CrmLeadBirthdayReminderV1,
  CrmLeadCapturedV1,
  CrmLeadCreatedV1,
  CrmLeadManualUpdatedV1,
  CrmLeadSubmissionCreatedV1,
  CrmLeadUpsertV2,
  CrmTagLeadApplyV1,
  CrmTagLeadRemoveV1,
} from '@clickmax/crm-events'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { Static } from '@sinclair/typebox'
import type { FastifyBaseLogger } from 'fastify'
import type { LeadActivitiesCategoriesSchema } from '../models.js'

export class CrmLeadActivitiesService {
  constructor(
    private apiDb: ApiKyselyDb,
    private crmDb: CrmKyselyDb,
  ) {}

  async registerLeadSubmissionActivity(
    data: Static<typeof CrmLeadSubmissionCreatedV1> | Static<typeof CrmLeadCapturedV1>,
    name: string,
    category: LeadActivitiesCategoriesSchema,
    eventName: string,
    log?: FastifyBaseLogger | null,
  ) {
    let project = null
    let page = null

    if (data.projectId) {
      project = this.apiDb
        .selectFrom('Projects')
        .where('id', '=', data.projectId)
        .where('ownerId', '=', data.ownerId)
        .executeTakeFirst()

      if (!project) {
        log?.error(data, 'Project Id Not found')
        return false
      }
    }

    if (data.pageId) {
      page = await this.apiDb
        .selectFrom('Pages')
        .where('id', '=', data.pageId)
        .where('projectId', '=', data.projectId!)
        .executeTakeFirst()

      if (!page) {
        log?.error(data, 'Page Id Not found')
        return false
      }
    }

    await this.crmDb
      .insertInto('LeadActivity')
      .values({
        leadId: data.leadId,
        name,
        eventName,
        category,
        meta: { ...data, project, page },
      })
      .execute()

    return true
  }

  async registerLeadTagActivity(
    data: Static<typeof CrmTagLeadApplyV1> | Static<typeof CrmTagLeadRemoveV1>,
    name: string,
    category: LeadActivitiesCategoriesSchema,
    eventName: string,
    log: FastifyBaseLogger | null,
  ) {
    const tagIds = Array.isArray(data.tagId) ? data.tagId : [data.tagId]
    const leadsIds = Array.isArray(data.leadId) ? data.leadId : [data.leadId]

    const tags = await this.crmDb
      .selectFrom('Tags')
      .select(['Tags.id', 'Tags.name', 'Tags.color'])
      .where('id', 'in', tagIds)
      .execute()

    const missingTags = tagIds.filter((tagId) => !tags.some((tag) => tag.id === tagId))
    if (missingTags.length) {
      log?.error({ missingTags }, 'Tags not found')
      return false
    }

    await this.crmDb
      .insertInto('LeadActivity')
      .values(
        leadsIds.flatMap((leadId) =>
          tags.map((tag) => ({
            meta: { ...data, tag },
            eventName,
            leadId,
            name,
            category,
          })),
        ),
      )
      .execute()

    return true
  }

  async registerLeadActivity(
    data:
      | Static<typeof CrmLeadCreatedV1>
      | Static<typeof CrmLeadBirthdayReminderV1>
      | Static<typeof CrmLeadManualUpdatedV1>,
    name: string,
    category: LeadActivitiesCategoriesSchema,
    eventName: string,
  ) {
    await this.crmDb
      .insertInto('LeadActivity')
      .values({
        category,
        eventName,
        name,
        leadId: data.leadId,
        meta: { ...data },
      })
      .execute()
  }

  async registerLeadUpsertActivity(
    data: Static<typeof CrmLeadUpsertV2>,
    name: string,
    category: LeadActivitiesCategoriesSchema,
    eventName: string,
    log?: FastifyBaseLogger | null,
  ) {
    const lead = await this.crmDb
      .selectFrom('Leads')
      .selectAll()
      .where('email', '=', data.email)
      .where('ownerId', '=', data.ownerId)
      .executeTakeFirst()

    if (!lead) {
      log?.info(data, 'Lead not found')
      return
    }

    await this.crmDb
      .insertInto('LeadActivity')
      .values({
        category,
        eventName,
        name,
        leadId: lead.id,
        meta: { ...data },
      })
      .execute()
  }
}
