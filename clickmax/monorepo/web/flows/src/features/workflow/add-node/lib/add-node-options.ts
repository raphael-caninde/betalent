import type { Step } from '@clickmax/flows-sdk'
import type { ElementType } from 'react'
import i18n from '@/shared/lib/i18n'
import { Mail, Plus } from '@/shared/ui/icons'

export interface AddNodeOptions {
  name: string
  type: Step['type']
  icon: ElementType
}

export function getAddNodeOptions(): AddNodeOptions[] {
  const t = i18n.t('workflowFeatures.addNewNode')

  return [
    { name: t.sequence, type: 'sequence', icon: Plus },
    { name: t.send_message, type: 'send_message', icon: Mail },
    { name: t.action, type: 'action', icon: Plus },
    { name: t.delay, type: 'delay', icon: Plus },
    { name: t.conditional, type: 'conditional', icon: Plus },
  ]
}
