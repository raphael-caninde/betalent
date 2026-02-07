import { kClickMaxEvent, listener } from '@clickmax/base-events'
import {
  CrmLeadBirthdayReminderV1,
  CrmLeadCapturedV1,
  CrmLeadCreatedV1,
  CrmLeadManualUpdatedV1,
  CrmLeadSubmissionCreatedV1,
  CrmLeadUpsertV2,
  CrmTagLeadApplyV1,
  CrmTagLeadRemoveV1,
} from '@clickmax/crm-events'
import type { FastifyInstance } from 'fastify'

const RegisterLeadSubmissionActivityListener = listener(
  CrmLeadSubmissionCreatedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.crm.registerLeadSubmissionActivity(
      data,
      'leadSubmission',
      'Lead',
      CrmLeadSubmissionCreatedV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterTagAppliedActivityListener = listener(
  CrmTagLeadApplyV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.crm.registerLeadTagActivity(
      data,
      'tagApplied',
      'Tag',
      CrmTagLeadApplyV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterTagRemovedActivityListener = listener(
  CrmTagLeadRemoveV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.crm.registerLeadTagActivity(
      data,
      'tagRemoved',
      'Tag',
      CrmTagLeadRemoveV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterCrmLeadBirthdayReminderActivityListener = listener(
  CrmLeadBirthdayReminderV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.crm.registerLeadActivity(
      data,
      'leadBirthdayReminder',
      'Lead',
      CrmLeadBirthdayReminderV1[kClickMaxEvent],
    )
  },
)

const RegisterCrmLeadCreatedActivityListener = listener(
  CrmLeadCreatedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.crm.registerLeadActivity(
      data,
      'leadCreated',
      'Lead',
      CrmLeadCreatedV1[kClickMaxEvent],
    )
  },
)

const RegisterCrmLeadCapturedActivityListener = listener(
  CrmLeadCapturedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.crm.registerLeadSubmissionActivity(
      data,
      'leadCaptured',
      'Lead',
      CrmLeadCapturedV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterCrmLeadManualUpdateActivityListener = listener(
  CrmLeadManualUpdatedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.crm.registerLeadActivity(
      data,
      'leadUpdatedManual',
      'Lead',
      CrmLeadManualUpdatedV1[kClickMaxEvent],
    )
  },
)

export type CrmLeadActivitiesEvents = (typeof CrmLeadActivitiesEvents)[number]
export const CrmLeadActivitiesEvents = [
  CrmLeadSubmissionCreatedV1,
  CrmTagLeadApplyV1,
  CrmTagLeadRemoveV1,
  CrmLeadCreatedV1,
  CrmLeadBirthdayReminderV1,
  CrmLeadCapturedV1,
  CrmLeadManualUpdatedV1,
  CrmLeadUpsertV2,
]

export const CrmLeadActivitiesListeners = [
  RegisterLeadSubmissionActivityListener,
  RegisterTagAppliedActivityListener,
  RegisterTagRemovedActivityListener,
  RegisterCrmLeadBirthdayReminderActivityListener,
  RegisterCrmLeadCreatedActivityListener,
  RegisterCrmLeadCapturedActivityListener,
  RegisterCrmLeadManualUpdateActivityListener,
]
