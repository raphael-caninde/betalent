import type { Step } from '@clickmax/flows-sdk'
import {
  getEmailSenderSignatureId,
  getTelegramSequenceBotId,
  getTelegramTriggerBotId,
  getWhatsappSequenceInstanceId,
  getWhatsappTriggerInstanceId,
} from '@/entities/workflow/lib/workflow-helpers'
import { isValidUuid } from '@/shared/lib/uuid-helpers'

export interface FlowDefaultDataAttributes {
  locked: boolean
}

export interface FlowDefaultData<T> {
  value: Exclude<T, undefined>
  attributes: FlowDefaultDataAttributes
}

export interface FlowDefaultDataMap {
  telegramBotId: FlowDefaultData<string | null>
  whatsappInstanceId: FlowDefaultData<string | null>
  emailSenderData: FlowDefaultData<EmailSenderData>
}

export interface EmailSenderData {
  senderSignatureId: string
}

export type FlowDefaultDataKey = keyof FlowDefaultDataMap

export type GetFlowDefaultDataValue<K extends FlowDefaultDataKey> = FlowDefaultDataMap[K]['value']

export function lockDefaultData<K extends FlowDefaultDataKey>(
  source: FlowDefaultDataMap,
  key: K,
  value?: GetFlowDefaultDataValue<K>,
) {
  const defData = source[key]

  defData.attributes.locked = true

  if (value !== undefined) defData.value = value
}

export function unlockDefaultData<K extends FlowDefaultDataKey>(
  source: FlowDefaultDataMap,
  key: K,
  value?: GetFlowDefaultDataValue<K>,
) {
  const defData = source[key]

  defData.attributes.locked = false

  if (value !== undefined) defData.value = value
}

export function editDefaultData<K extends FlowDefaultDataKey>(
  source: FlowDefaultDataMap,
  key: K,
  value: GetFlowDefaultDataValue<K>,
) {
  const defData = source[key]

  if (defData.attributes.locked) return false

  defData.value = value
  return true
}

export function loadDefaultDataFromStep(source: FlowDefaultDataMap, step: Step) {
  const botId = getTelegramTriggerBotId(step)

  if (isValidUuid(botId)) {
    return lockDefaultData(source, 'telegramBotId', botId)
  }

  const instanceId = getWhatsappTriggerInstanceId(step)

  if (isValidUuid(instanceId)) {
    return editDefaultData(source, 'whatsappInstanceId', instanceId)
  }

  const seqBotId = getTelegramSequenceBotId(step)

  if (isValidUuid(seqBotId)) {
    return editDefaultData(source, 'telegramBotId', seqBotId)
  }

  const seqInstanceId = getWhatsappSequenceInstanceId(step)

  if (isValidUuid(seqInstanceId)) {
    return editDefaultData(source, 'whatsappInstanceId', seqInstanceId)
  }

  const senderSignatureId = getEmailSenderSignatureId(step)

  if (isValidUuid(senderSignatureId)) {
    return editDefaultData(source, 'emailSenderData', { senderSignatureId })
  }
}
