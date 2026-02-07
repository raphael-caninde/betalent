import type {
  TriggerEventLeadCreate,
  TriggerEventLeadCreated2,
  TriggerEventTagApplied,
  TriggerEventTagRemoved,
} from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'
import { isEventTrigger } from '@/entities/workflow/lib/step-helpers/trigger/event-base'
import i18n from '@/shared/lib/i18n'
import { SelectOptionsFromDictionary } from '@/shared/lib/select-helpers'

export interface TriggerEventLeadMetadata {
  funnelId?: string
}

export const isLeadCapturedEventStep = isEventTrigger('crm.lead.captured.v1')

export const isLeadCreatedEventStep = isEventTrigger('crm.lead.created.v1')

export const isTagAppliedEventStep = isEventTrigger('crm.tag.lead.apply.v1')

export const isTagRemovedEventStep = isEventTrigger('crm.tag.lead.remove.v1')

export type TriggerEventTagStep = TriggerEventTagApplied | TriggerEventTagRemoved

export type TriggerEventLeadStep = TriggerEventLeadCreate | TriggerEventLeadCreated2

export const isTagEventTriggerStep = isStepType<TriggerEventTagStep>(
  (step) => isTagAppliedEventStep(step) || isTagRemovedEventStep(step),
)

export const isLeadEventTriggerStep = isStepType<TriggerEventLeadStep>(
  (step) => isLeadCapturedEventStep(step) || isLeadCreatedEventStep(step),
)

const tEvents = i18n.t('nodes.trigger.event')
const tagEventLabels = {
  'crm.tag.lead.apply.v1': tEvents.crm.tag.lead.apply.v1,
  'crm.tag.lead.remove.v1': tEvents.crm.tag.lead.remove.v1,
} satisfies Record<TriggerEventTagStep['triggerEvent'], string>

export const getTagEventOptions = () => SelectOptionsFromDictionary(tagEventLabels)

const leadEventLabels = {
  'crm.lead.created.v1': tEvents.crm.lead.created.v1,
  'crm.lead.captured.v1': tEvents.crm.lead.captured.v1,
} satisfies Record<(TriggerEventLeadCreate | TriggerEventLeadCreated2)['triggerEvent'], string>

export const getLeadEventOptions = () => SelectOptionsFromDictionary(leadEventLabels)

export function normalizeTriggerTagId(tagId?: TriggerEventTagStep['triggerEventMatch']['tagId']) {
  return Array.isArray(tagId) ? tagId[0] : tagId
}
