import { Badge, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import * as Tabs from '@radix-ui/react-tabs'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import { ChevronRight, Instagram, Telegram, Whatsapp } from '@/shared/ui/icons'
import { TelegramSettings } from './telegram-settings'
import { WhatsappSettings } from './whatsapp-settings'

interface TabItemProps {
  value: string
  label: string
  icon: React.ReactNode
  disabled?: boolean
}

function TabItem({ value, label, icon, disabled = false }: TabItemProps) {
  const { t } = useTranslation()

  const activeClassName =
    'transition-colors group-hover:text-primary-600 group-data-[state=active]:text-primary-600'
  return (
    <Tabs.Trigger
      value={value}
      className={cn(
        'group flex w-full items-center justify-between border-gray-300 border-b px-4 py-8',
        !disabled ? '' : 'opacity-50',
      )}
      disabled={disabled}
    >
      <div className="flex items-center gap-4">
        {icon}
        <span className={cn('font-semibold text-black-base text-sm', !disabled && activeClassName)}>
          {label}
        </span>{' '}
      </div>
      {!disabled ? (
        <ChevronRight
          className={cn('w-3 transition-colors group-hover:text-primary-600', activeClassName)}
        />
      ) : (
        <Badge colorScheme="gray">{t('common.commingSoon')}</Badge>
      )}
    </Tabs.Trigger>
  )
}

export const SettingsModal = NiceModal.create(() => {
  const { visible, remove } = useModal()

  return (
    <Modal.Root open={visible} onOpenChange={remove}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="w-[80%] min-w-0 max-w-[902px] items-start justify-start overflow-x-hidden p-0 text-start">
          <Tabs.Root
            className="flex w-full flex-row"
            defaultValue="telegram"
            activationMode="manual"
          >
            <Tabs.List className="w-full max-w-[329px] bg-gray-base">
              <TabItem
                value="whatsapp"
                label="WhatsApp"
                icon={<Whatsapp className="text-green-900" />}
              />
              <TabItem value="telegram" disabled label="Telegram" icon={<Telegram />} />
              <TabItem
                value="instagram"
                label="Instagram"
                icon={<Instagram className="text-[#C026D3]" />}
                disabled
              />
            </Tabs.List>
            <div className="w-full">
              <Tabs.Content value="telegram">
                <TelegramSettings />
              </Tabs.Content>
              <Tabs.Content value="whatsapp">
                <WhatsappSettings />
              </Tabs.Content>
            </div>
          </Tabs.Root>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})

SettingsModal.displayName = 'SettingsModal'
