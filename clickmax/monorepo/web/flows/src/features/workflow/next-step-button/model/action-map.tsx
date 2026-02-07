import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import i18n from '@/shared/lib/i18n'
import { AlarmClock, Mail, Telegram, Thunder, Whatsapp } from '@/shared/ui/icons'
import {
  openSetupActionDrawer,
  openSetupConditionalDrawer,
  openSetupDelayDrawer,
  openSetupEmailDrawer,
  openSetupInvokeDrawer,
  openSetupSequenceDrawer,
} from '../../drawers/lib/open-workflow-drawers'

export interface ActionMap {
  [key: string]: {
    name: string
    icon: (data?: { type?: string }) => React.ReactNode
    drawer: ((props: BaseStepDrawer) => Promise<unknown>) | null
  }
}

export function getActionMap(): ActionMap {
  const actionMap = i18n.t('workflowFeatures.nextStepButton.actionMap')

  return {
    action: {
      name: actionMap.action,
      icon: () => <Thunder />,
      drawer: openSetupActionDrawer,
    },
    conditional: {
      name: actionMap.conditional,
      icon: () => <></>,
      drawer: openSetupConditionalDrawer,
    },
    sequence: {
      name: actionMap.sequence,
      icon: (meta?: { type?: string }) => {
        switch (meta?.type) {
          case 'telegram':
            return <Telegram />

          case 'whatsapp':
            return <Whatsapp />

          default:
            return null
        }
      },
      drawer: openSetupSequenceDrawer,
    },
    send_message: {
      name: actionMap.send_message,
      icon: () => <Mail />,
      drawer: openSetupEmailDrawer,
    },
    invoke: {
      name: actionMap.invoke,
      icon: () => <Thunder />,
      drawer: openSetupInvokeDrawer,
    },
    delay: {
      name: actionMap.delay,
      icon: () => <AlarmClock />,
      drawer: openSetupDelayDrawer,
    },
    default: {
      name: actionMap.default,
      icon: () => <></>,
      drawer: null,
    },
  }
}
