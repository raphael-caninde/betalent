import {
  CrmLeadCapturedV1,
  CrmLeadCreatedV1,
  CrmTagLeadApplyV1,
  CrmTagLeadRemoveV1,
} from '@clickmax/crm-events'
import type { Static } from '@sinclair/typebox'
import { createTriggerEvent } from '../base-event.js'

export type TriggerEventTagAppliedSchema = Static<typeof TriggerEventTagAppliedSchema>
export const TriggerEventTagAppliedSchema = createTriggerEvent(
  'event',
  CrmTagLeadApplyV1,
  ['tagId'],
  { $id: 'TriggerEventTagApplied' },
)

export type TriggerEventTagRemovedSchema = Static<typeof TriggerEventTagRemovedSchema>
export const TriggerEventTagRemovedSchema = createTriggerEvent(
  'event',
  CrmTagLeadRemoveV1,
  ['tagId'],
  { $id: 'TriggerEventTagRemoved' },
)

export type TriggerEventLeadCapturedSchema = Static<typeof TriggerEventLeadCapturedSchema>
export const TriggerEventLeadCapturedSchema = createTriggerEvent(
  'event',
  CrmLeadCapturedV1,
  ['ownerId', 'projectId', 'pageId'],
  { $id: 'TriggerEventLeadCreate' },
)

export type TriggerEventLeadCreatedSchema = Static<typeof TriggerEventLeadCreatedSchema>
export const TriggerEventLeadCreatedSchema = createTriggerEvent(
  'event',
  CrmLeadCreatedV1,
  ['ownerId', 'projectId', 'pageId'],
  { $id: 'TriggerEventLeadCreated2' },
)
