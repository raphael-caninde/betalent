import type { ListFlows2xxDataItemMode } from '@clickmax/flows-sdk'
import Icons from '@/components/atoms/icons'

type ListFlows2xxDataItemModeType = keyof typeof ListFlows2xxDataItemMode

export type WorkflowTypeKey = 'whatsapp' | 'telegram' | 'email' | 'tag' | 'event'

export const WorkflowType = {
  whatsapp: (
    <Icons.WhatsappLines height={22} width={22} className="pointer-events-none" stroke="gray" />
  ),
  telegram: (
    <Icons.TelegramRounded height={22} width={22} className="pointer-events-none" stroke="blue" />
  ),
  email: (
    <Icons.EmailRounded height={22} width={22} className="pointer-events-none" stroke="gray" />
  ),
  tag: <Icons.Tags height={22} width={22} className="pointer-events-none" stroke="green" />,
  event: <Icons.Thunder height={22} width={22} stroke="blue" />,
}

export function getWorkflowType(startStep: any): WorkflowTypeKey {
  const type = startStep.input.type

  if (type !== 'event') return type

  switch (startStep.triggerEvent) {
    case 'crm.tag.lead.apply.v1':
    case 'crm.tag.lead.remove.v1':
      return 'tag'
    default:
      return 'event'
  }
}

export function canDeleteFlow(mode: ListFlows2xxDataItemModeType) {
  return mode === 'draft' || mode === 'template' || mode === 'archived'
}

export function canEditFlow(mode: ListFlows2xxDataItemModeType) {
  return mode === 'draft' || mode === 'scheduled' || mode === 'template'
}

export function canArchive(mode: ListFlows2xxDataItemModeType) {
  return mode !== 'archived'
}

export function canPause(mode: ListFlows2xxDataItemModeType) {
  return mode !== 'closed' && mode !== 'archived'
}
