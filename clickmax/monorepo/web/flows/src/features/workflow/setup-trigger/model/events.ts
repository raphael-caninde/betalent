import type { TriggerStepEvent } from '@clickmax/flows-sdk'
import {
  getCheckoutEventOptions,
  getLeadEventOptions,
  getTagEventOptions,
} from '@/entities/workflow/lib/step-helpers/trigger'
import i18n from '@/shared/lib/i18n'
import type { SelectOption } from '@/shared/lib/select-helpers'

export type PossibleEvents = Exclude<
  TriggerStepEvent['triggerEvent'],
  'crm.lead.birthday.reminder.v1'
>

export interface TriggerEventGroup {
  category: string
  items: SelectOption<PossibleEvents>[]
}

const eventCategories = i18n.t('workflowFeatures.setupTrigger.event.categories')

const tagEvents: TriggerEventGroup = {
  category: eventCategories.tag,
  items: getTagEventOptions(),
}

const leadEvents: TriggerEventGroup = {
  category: eventCategories.lead,
  items: getLeadEventOptions(),
}

const checkoutEvents: TriggerEventGroup = {
  category: eventCategories.checkout,
  items: getCheckoutEventOptions(),
}

const defaultEvents: TriggerEventGroup[] = [tagEvents, leadEvents, checkoutEvents]

export function getEvents() {
  return defaultEvents
}
