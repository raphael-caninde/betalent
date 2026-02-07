import type {
  GetCollectedFlowIds2xxItem,
  ImportSharedFlowsResponseSchema,
  Step,
} from '@clickmax/flows-sdk'
import { createImportStep } from '@/entities/workflow/lib/import/import-factory'
import { getConditionalsByTypes } from '@/entities/workflow/lib/step-helpers/conditional'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import {
  isCheckoutEventTriggerStep,
  isLeadEventTriggerStep,
  isTagEventTriggerStep,
  isTelegramChannelStep,
  isWhatsappChannelStep,
  normalizeTriggerTagId,
} from '@/entities/workflow/lib/step-helpers/trigger'
import i18n from '@/shared/lib/i18n'

export type ImportFlowStepType =
  | 'project'
  | 'telegram'
  | 'whatsapp'
  | 'email'
  | 'list'
  | 'tag'
  | 'tagList'
  | 'pageFunnel'
  | 'name'
  | 'productOffer'

export interface ImportFlowStepSummaryParams {
  projectSlug?: string
  funnelName?: string
}

export interface ImportFlowStepSummary {
  description: string
  linkDisplay: string | null
  path: string | null
}

export type ImportFlowStepProjectData = {
  projectId: string
  projectSlug: string
}
export type ImportFlowStepTelegramData = {
  botId: string
  botUsername: string
}
export type ImportFlowStepWhatsappData = {
  whatsappId: string
  whatsappNumber: string
}

export type ImportFlowStepPageFunnelData = {
  funnelId: string
  pageId: string
}

export type ImportFlowStepProductOfferData = {
  productId: string
  offerId: string
}

export interface ImportFlowStepDataMap {
  project: ImportFlowStepProjectData
  telegram: ImportFlowStepTelegramData
  whatsapp: ImportFlowStepWhatsappData
  pageFunnel: ImportFlowStepPageFunnelData
  email: string
  list: string
  tag: string
  tagList: string[]
  name: string
  productOffer: ImportFlowStepProductOfferData
}

export type ImportFlowIds = keyof typeof GetCollectedFlowIds2xxItem

export interface ImportFlowStep<T extends ImportFlowStepType = ImportFlowStepType> {
  type: T
  stepIds: string[]
  data: ImportFlowStepDataMap[T]
  match: string | string[]
}

export type ImportFlowStepOptions<T extends ImportFlowStepType> = Partial<
  Omit<ImportFlowStep<T>, 'type' | 'selectedData'>
>

export type ImportFlowStepProject = ImportFlowStep<'project'>
export type ImportFlowStepTelegram = ImportFlowStep<'telegram'>
export type ImportFlowStepWhatsapp = ImportFlowStep<'whatsapp'>
export type ImportFlowStepEmail = ImportFlowStep<'email'>
export type ImportFlowStepList = ImportFlowStep<'list'>
export type ImportFlowStepTag = ImportFlowStep<'tag'>
export type ImportFlowStepTagList = ImportFlowStep<'tagList'>
export type ImportFlowStepPageFunnel = ImportFlowStep<'pageFunnel'>
export type ImportFlowStepName = ImportFlowStep<'name'>
export type ImportFlowStepProductOffer = ImportFlowStep<'productOffer'>

export interface ImportFlowStepMap {
  project: ImportFlowStepProject
  telegram: ImportFlowStepTelegram
  whatsapp: ImportFlowStepWhatsapp
  email: ImportFlowStepEmail
  list: ImportFlowStepList
  tag: ImportFlowStepTag
  tagList: ImportFlowStepTagList
  pageFunnel: ImportFlowStepPageFunnel
  name: ImportFlowStepName
  productOffer: ImportFlowStepProductOffer
}

export type ImportFlowSteps = Array<ImportFlowStepMap[ImportFlowStepType]>

export interface ImportFlowEntity {
  id: string
  name: string
}

export interface ImportFlowData {
  importSteps: ImportFlowSteps
  entities: ImportSharedFlowsResponseSchema
}

export type ImportFlowStepSummaryMap = Record<ImportFlowStepType, ImportFlowStepSummary | null>

const tSummary = i18n.t('entities.workflow.importFlow.summaryItems')
const importSummaryMap = {
  email: {
    description: tSummary.emailDescription,
    linkDisplay: tSummary.configure,
    path: '/creator/domains',
  },
  list: {
    description: tSummary.listDescription,
    linkDisplay: tSummary.configure,
    path: '/leads/lists',
  },
  tag: {
    description: tSummary.tagDescription,
    linkDisplay: tSummary.configure,
    path: '/leads/tags',
  },
  tagList: {
    description: tSummary.tagDescription,
    linkDisplay: tSummary.configure,
    path: '/leads/tags',
  },
  pageFunnel: {
    description: tSummary.pageFunnelDescription,
    linkDisplay: null,
    path: null,
  },
  telegram: {
    description: tSummary.telegramDescription,
    linkDisplay: null,
    path: null,
  },
  whatsapp: {
    description: tSummary.whatsappDescription,
    linkDisplay: tSummary.acquire,
    path: '/settings/profile/packages',
  },
  productOffer: {
    description: tSummary.productOfferDescription,
    linkDisplay: null,
    path: null,
  },
  project: null,
  name: null,
} satisfies ImportFlowStepSummaryMap

export function getImportSummary<T extends ImportFlowStepType>(type: T) {
  return importSummaryMap[type]
}

const entityIdsMap = {
  email: 'emailSenderSignatureId',
  list: 'listId',
  name: null,
  pageFunnel: 'pageId',
  productOffer: 'offerId',
  project: 'projectId',
  tag: 'tagId',
  tagList: 'tagId',
  telegram: 'telegramBotId',
  whatsapp: 'whatsappInstanceAllocationId',
} satisfies Record<ImportFlowStepType, ImportFlowIds | null>

export function getEntityId<T extends ImportFlowStepType>(type: T) {
  return entityIdsMap[type]
}

const importInitialData: ImportFlowStepDataMap = {
  project: { projectId: '', projectSlug: '' },
  telegram: { botId: '', botUsername: '' },
  whatsapp: { whatsappId: '', whatsappNumber: '' },
  pageFunnel: { funnelId: '', pageId: '' },
  productOffer: { productId: '', offerId: '' },
  email: '',
  list: '',
  name: '',
  tag: '',
  tagList: [],
}

export function getImportInitialData<T extends ImportFlowStepType>(type: T) {
  return importInitialData[type]
}

export function getStepTypes(steps: ImportFlowSteps) {
  return steps.reduce((types, current) => {
    if (
      !types.find(
        (type) => type === current.type || getEntityId(type) === getEntityId(current.type),
      )
    ) {
      types.push(current.type)
    }

    return types
  }, [] as ImportFlowStepType[])
}

export function getMatchingStep(steps: ImportFlowSteps, match: string) {
  return steps.find((s) => s.match === match)
}

export type ImportData<T extends ImportFlowStepType = ImportFlowStepType> = Pick<
  ImportFlowStep<T>,
  'match' | 'type'
>

export function getStepImportData(step: Step): ImportData[] {
  if (
    step.type === 'delay' ||
    step.type === 'collect' ||
    step.type === 'timeout' ||
    step.type === 'debug' ||
    step.type === 'invoke' ||
    ('triggerEvent' in step && step.triggerEvent === 'crm.lead.birthday.reminder.v1')
  ) {
    return []
  }

  const { type, input } = step

  if (type === 'action') {
    if (step.action === 'addTag' || step.action === 'removeTag')
      return [{ type: 'tagList', match: step.input.tagId }]
  }

  if (type === 'conditional') {
    const importConditionals = getConditionalsByTypes(step, 'tagApplied', 'belongsToList')

    return importConditionals.map<ImportData>((s) =>
      s.type === 'tagApplied' ? { type: 'tag', match: s.tagId } : { type: 'list', match: s.listId },
    )
  }

  if (type === 'send_message') {
    if (input.type === 'email') return [{ type: 'email', match: input.emailSenderSignatureId }]

    if (input.type === 'telegram') return [{ type: 'telegram', match: input.telegramBotId }]

    if (input.whatsappInstanceAllocationId)
      return [{ type: 'whatsapp', match: input.whatsappInstanceAllocationId }]
  }

  if (type === 'sequence') {
    const meta = getStepMetadata(step)

    if (meta) return [{ type: meta.type, match: meta.botId }]
  }

  if (type === 'trigger') {
    if ('listId' in input) return [{ type: 'list', match: input.listId }]

    if (!('triggerEvent' in step)) return []

    if (isWhatsappChannelStep(step)) {
      const { instanceAllocationId } = step.triggerEventMatch

      return instanceAllocationId ? [{ type: 'whatsapp', match: instanceAllocationId }] : []
    }
    if (isTelegramChannelStep(step)) {
      const { telegramBotId } = step.triggerEventMatch

      return telegramBotId ? [{ type: 'telegram', match: telegramBotId }] : []
    }
    if (isTagEventTriggerStep(step)) {
      const { tagId } = step.triggerEventMatch
      const match = normalizeTriggerTagId(tagId)

      return match ? [{ type: 'tag', match }] : []
    }
    if (isLeadEventTriggerStep(step)) {
      const { pageId } = step.triggerEventMatch

      return pageId ? [{ type: 'pageFunnel', match: pageId }] : []
    }

    if (isCheckoutEventTriggerStep(step)) {
      const { offerId } = step.triggerEventMatch

      return offerId ? [{ type: 'productOffer', match: offerId }] : []
    }

    // works as type assertion
    return step
  }

  return []
}

export function matchImportStep(importData: ImportData, importSteps: ImportFlowStep[]) {
  return importSteps.find((step) => {
    if (importData.type !== step.type) return false

    if (Array.isArray(importData.match) && Array.isArray(step.match))
      return importData.match.every((m, index) => m === step.match[index])

    if (typeof importData.match === 'string' && typeof step.match === 'string')
      return step.match === importData.match

    return false
  })
}

export function addImportData<T extends ImportFlowStepType>(
  importData: ImportData<T>,
  stepId: string,
  importSteps: ImportFlowStep[],
) {
  const { type, match } = importData

  const matchedImportStep = matchImportStep(importData, importSteps)

  if (matchedImportStep) return matchedImportStep.stepIds.push(stepId)

  const initialData = getImportInitialData(type)

  importSteps.push(createImportStep(type, initialData, { match, stepIds: [stepId] }))
  return
}

export function isInvalidImportData<T extends ImportFlowStepType>({
  data,
  type,
}: ImportFlowStepMap[T]): boolean {
  if (type === 'project') return !data.projectId

  if (type === 'whatsapp') return !data.whatsappId

  if (type === 'telegram') return !data.botId

  if (type === 'pageFunnel') return !data.pageId

  if (type === 'productOffer') return !data.offerId

  if (type === 'tagList') return !data.length

  return !data
}
