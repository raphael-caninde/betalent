import { Icons } from '@/components/atoms'

export const WorkflowType = {
  whatsapp: (
    <Icons.WhatsappRounded
      height={22}
      width={22}
      className="pointer-events-none"
    />
  ),
  telegram: (
    <Icons.TelegramRounded
      height={22}
      width={22}
      className="pointer-events-none"
      stroke="blue"
    />
  ),
  email: (
    <Icons.EmailRounded
      height={22}
      width={22}
      className="pointer-events-none"
      stroke="blue"
    />
  ),
  tag: (
    <Icons.Tags
      height={22}
      width={22}
      className="pointer-events-none"
      stroke="green"
    />
  ),
  event: (
    <Icons.Thunder
      height={22}
      width={22}
      stroke='blue'
    />
  )
}

export function getWorkflowType (startStep) {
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

export function canDeleteFlow (mode) {
  return mode === 'draft' || mode === 'template'
}

export function canEditFlow (mode) {
  return mode === 'draft' || mode === 'scheduled' || mode === 'template'
}

export function canArchive (mode) {
  return mode === 'active' || mode === 'closed'
}

export function canPause (mode) {
  return mode === 'active'
}

export function canTemplateFlow (mode) {
  return mode === 'draft'
}

export function isLockedFlow (modeMeta) {
  return modeMeta?.locked
}
