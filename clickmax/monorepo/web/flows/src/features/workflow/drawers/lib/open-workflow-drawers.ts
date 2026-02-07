import NiceModal from '@ebay/nice-modal-react'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import type { ArchiveFlowModalProps } from '@/features/workflow/archive-flow-modal'
import type { CloseFlowModalProps } from '@/features/workflow/close-flow-modal'
import type { AddWhatsappNewNumberModalProps } from '@/features/workflow/setup-trigger/ui/channel/whatsapp/add-whatsapp-new-number-modal'
import type { ImportFlowModalProps } from '../../import-flow/ui/import-flow-modal'
import type { ImportFlowStepsModalProps } from '../../import-flow/ui/steps/import-flow-steps-drawer'
import type { SelectTriggerChannelDrawerProps } from '../../setup-channel/select-trigger-channel-drawer'
import type { ConnectTelegramBotDrawerProps } from '../../setup-channel/telegram/connect-telegram-bot-drawer'
import type { ConnectWhatsappInstancesDrawerProps } from '../../setup-channel/whatsapp/connect-whatsapp-instances-drawer'
import type { GetTelegramBotLinkDrawerProps } from '../../setup-trigger/ui/channel/telegram/get-telegram-bot-link-drawer'
import type { SelectTelegramTriggerDrawerProps } from '../../setup-trigger/ui/channel/telegram/select-telegram-trigger-drawer'
import type { GetWhatsappInstanceLinkDrawerProps } from '../../setup-trigger/ui/channel/whatsapp/get-whatsapp-instance-link-drawer'
import type { SelectWhatsappTriggerDrawerProps } from '../../setup-trigger/ui/channel/whatsapp/select-whatsapp-trigger-drawer'

export const openSetupSequenceDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('SetupSequenceDrawer', props)

export const openSetupActionDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('SetupActionDrawer', props)

export const openSetupDelayDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('SetupDelayDrawer', props)

export const openSetupConditionalDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('SetupConditionalDrawer', props)

export const openAddContactActionDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('AddContactActionDrawer', props)

export const openRemoveContactActionDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('RemoveContactActionDrawer', props)

export const openAddTagActionDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('AddTagActionDrawer', props)

export const openRemoveTagActionDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('RemoveTagActionDrawer', props)

export const openConnectTelegramBotDrawer = (props: ConnectTelegramBotDrawerProps) =>
  NiceModal.show('ConnectTelegramBotDrawer', props)

export const openConnectTelegramBotHelpModal = () => NiceModal.show('ConnectTelegramBotHelpModal')

export const openSelectTelegramTriggerDrawer = (props: SelectTelegramTriggerDrawerProps) =>
  NiceModal.show('SelectTelegramTriggerDrawer', props)

export const openSelectWhatsappTriggerDrawer = (props: SelectWhatsappTriggerDrawerProps) =>
  NiceModal.show('SelectWhatsappTriggerDrawer', props)

export const openConnectWhatsappInstancesDrawer = (props: ConnectWhatsappInstancesDrawerProps) =>
  NiceModal.show('ConnectWhatsappInstancesDrawer', props)

export const openGetTelegramBotLinkDrawer = (props: GetTelegramBotLinkDrawerProps) =>
  NiceModal.show('GetTelegramBotLinkDrawer', props)

export const openSelectTriggerChannelDrawer = (props: SelectTriggerChannelDrawerProps) =>
  NiceModal.show('SelectTriggerChannelDrawer', props)

export const openSelectTriggerEventDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('SelectTriggerEventDrawer', props)

export const openSelectTriggerListDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('SelectTriggerListDrawer', props)

export const openGetWhatsappInstanceLinkDrawer = (props: GetWhatsappInstanceLinkDrawerProps) =>
  NiceModal.show('GetWhatsappInstanceLinkDrawer', props)

export const openSelectTriggerTypeDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('SelectTriggerTypeDrawer', props)

export const openSetupEmailDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('SetupEmailDrawer', props)

export const openSetupInvokeDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('SetupInvokeDrawer', props)

export const openAutomationConnectModal = (props: BaseStepDrawer) =>
  NiceModal.show('AutomationConnectModal', props)

export const openSettingsModal = () => NiceModal.show('SettingsModal')

export const openEmailEditorDrawer = (props: BaseStepDrawer) =>
  NiceModal.show('EmailEditorDrawer', props)

export const openAddWhatsappNewNumberModal = (props?: AddWhatsappNewNumberModalProps) =>
  NiceModal.show('AddWhatsappNewNumberModal', props ?? {})

export const openErrorWhatsappNewNumberModal = () => NiceModal.show('ErrorWhatsappNewNumberModal')

export const openArchiveFlowModal = (props: ArchiveFlowModalProps) =>
  NiceModal.show('ArchiveFlowModal', props)

export const openCloseFlowModal = (props: CloseFlowModalProps) =>
  NiceModal.show('CloseFlowModal', props)

export const openImportFlowStepsModal = (props: ImportFlowStepsModalProps) =>
  NiceModal.show('ImportFlowStepsModal', props)

export const openImportFlowModal = (props: ImportFlowModalProps) =>
  NiceModal.show('ImportFlowModal', props)
