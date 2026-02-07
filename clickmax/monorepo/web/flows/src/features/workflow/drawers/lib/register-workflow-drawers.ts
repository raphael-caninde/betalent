import NiceModal from '@ebay/nice-modal-react'
import { ArchiveFlowModal } from '@/features/workflow/archive-flow-modal'
import { CloseFlowModal } from '@/features/workflow/close-flow-modal'
import { SettingsModal } from '@/features/workflow/settings-modal'
import { AddContactActionDrawer } from '@/features/workflow/setup-action/ui/contact/add-contact-action-drawer'
import { RemoveContactActionDrawer } from '@/features/workflow/setup-action/ui/contact/remove-contact-action-drawer'
import { SetupActionDrawer } from '@/features/workflow/setup-action/ui/setup-action-drawer'
import { AddTagActionDrawer } from '@/features/workflow/setup-action/ui/tag/add-tag-action-drawer'
import { RemoveTagActionDrawer } from '@/features/workflow/setup-action/ui/tag/remove-tag-action-drawer'
import { SelectTriggerChannelDrawer } from '@/features/workflow/setup-channel/select-trigger-channel-drawer'
import { ConnectTelegramBotDrawer } from '@/features/workflow/setup-channel/telegram/connect-telegram-bot-drawer'
import { ConnectTelegramBotHelpModal } from '@/features/workflow/setup-channel/telegram/connect-telegram-bot-help-modal'
import { ConnectWhatsappInstancesDrawer } from '@/features/workflow/setup-channel/whatsapp/connect-whatsapp-instances-drawer'
import { SetupConditionalDrawer } from '@/features/workflow/setup-conditional/ui/setup-conditional-drawer'
import { SetupDelayDrawer } from '@/features/workflow/setup-delay/ui/setup-delay-drawer'
import { EmailEditorDrawer } from '@/features/workflow/setup-email/ui/editor/email-editor-drawer'
import { SetupEmailDrawer } from '@/features/workflow/setup-email/ui/setup-email-drawer'
import { AutomationConnectModal } from '@/features/workflow/setup-invoke/ui/automation-connect-modal'
import { SetupInvokeDrawer } from '@/features/workflow/setup-invoke/ui/setup-invoke-drawer'
import { SetupSequenceDrawer } from '@/features/workflow/setup-message/ui/setup-sequence-drawer'
import { SelectTriggerListDrawer } from '@/features/workflow/setup-trigger/ui/broadcast/select-trigger-list-drawer'
import { GetTelegramBotLinkDrawer } from '@/features/workflow/setup-trigger/ui/channel/telegram/get-telegram-bot-link-drawer'
import { SelectTelegramTriggerDrawer } from '@/features/workflow/setup-trigger/ui/channel/telegram/select-telegram-trigger-drawer'
import { AddWhatsappNewNumberModal } from '@/features/workflow/setup-trigger/ui/channel/whatsapp/add-whatsapp-new-number-modal'
import { GetWhatsappInstanceLinkDrawer } from '@/features/workflow/setup-trigger/ui/channel/whatsapp/get-whatsapp-instance-link-drawer'
import { SelectWhatsappTriggerDrawer } from '@/features/workflow/setup-trigger/ui/channel/whatsapp/select-whatsapp-trigger-drawer'
import { SelectTriggerEventDrawer } from '@/features/workflow/setup-trigger/ui/event/select-trigger-event-drawer'
import { SelectTriggerTypeDrawer } from '@/features/workflow/setup-trigger/ui/select-trigger-type-drawer'
import { ImportFlowModal } from '../../import-flow/ui/import-flow-modal'
import { ImportFlowStepsModal } from '../../import-flow/ui/steps/import-flow-steps-drawer'
import { ErrorWhatsappNewNumberModal } from '../../setup-trigger/ui/channel/whatsapp/error-whatsapp-new-number-modal'

NiceModal.register('SetupSequenceDrawer', SetupSequenceDrawer)
NiceModal.register('SetupActionDrawer', SetupActionDrawer)
NiceModal.register('SetupDelayDrawer', SetupDelayDrawer)
NiceModal.register('SetupConditionalDrawer', SetupConditionalDrawer)
NiceModal.register('SetupEmailDrawer', SetupEmailDrawer)
NiceModal.register('SetupInvokeDrawer', SetupInvokeDrawer)
NiceModal.register('AddContactActionDrawer', AddContactActionDrawer)
NiceModal.register('RemoveContactActionDrawer', RemoveContactActionDrawer)
NiceModal.register('AddTagActionDrawer', AddTagActionDrawer)
NiceModal.register('RemoveTagActionDrawer', RemoveTagActionDrawer)
NiceModal.register('ConnectTelegramBotDrawer', ConnectTelegramBotDrawer)
NiceModal.register('ConnectTelegramBotHelpModal', ConnectTelegramBotHelpModal)
NiceModal.register('AutomationConnectModal', AutomationConnectModal)
NiceModal.register('SelectTelegramTriggerDrawer', SelectTelegramTriggerDrawer)
NiceModal.register('SelectTriggerChannelDrawer', SelectTriggerChannelDrawer)
NiceModal.register('SelectTriggerEventDrawer', SelectTriggerEventDrawer)
NiceModal.register('SelectTriggerListDrawer', SelectTriggerListDrawer)
NiceModal.register('GetTelegramBotLinkDrawer', GetTelegramBotLinkDrawer)
NiceModal.register('GetWhatsappInstanceLinkDrawer', GetWhatsappInstanceLinkDrawer)
NiceModal.register('SelectTriggerTypeDrawer', SelectTriggerTypeDrawer)
NiceModal.register('SettingsModal', SettingsModal)
NiceModal.register('SelectWhatsappTriggerDrawer', SelectWhatsappTriggerDrawer)
NiceModal.register('AddWhatsappNewNumberModal', AddWhatsappNewNumberModal)
NiceModal.register('ConnectWhatsappInstancesDrawer', ConnectWhatsappInstancesDrawer)
NiceModal.register('EmailEditorDrawer', EmailEditorDrawer)
NiceModal.register('ErrorWhatsappNewNumberModal', ErrorWhatsappNewNumberModal)
NiceModal.register('ArchiveFlowModal', ArchiveFlowModal)
NiceModal.register('CloseFlowModal', CloseFlowModal)
NiceModal.register('ImportFlowStepsModal', ImportFlowStepsModal)
NiceModal.register('ImportFlowModal', ImportFlowModal)
