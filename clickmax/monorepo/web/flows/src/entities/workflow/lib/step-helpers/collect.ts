import type { CollectStep, UpdateField } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'
import i18n from '@/shared/lib/i18n'
import { SelectOptionsFromDictionary } from '@/shared/lib/select-helpers'

export const isCollectStep = isStepType<CollectStep>((step) => step?.type === 'collect')

export type CollectStepFieldType = keyof typeof UpdateField

const fieldTypes = i18n.t('workflowFeatures.setupMessage.collect.popup.fieldType')

const UNSUPPORTED_fieldTypeOptions = { custom: fieldTypes.custom }

const fieldTypeOptions: Record<string, string> = {
  name: fieldTypes.name,
  telephone: fieldTypes.telephone,
  email: fieldTypes.email,
  ...(!import.meta.env.PROD && UNSUPPORTED_fieldTypeOptions),
}

export function getFieldTypeOptions() {
  return SelectOptionsFromDictionary(fieldTypeOptions)
}
