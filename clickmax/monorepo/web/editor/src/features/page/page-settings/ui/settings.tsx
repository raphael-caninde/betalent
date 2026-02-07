import NiceModal, { useModal } from '@ebay/nice-modal-react'
import * as Tabs from '@radix-ui/react-tabs'
import { useRef, useState } from 'react'
import { usePageContext } from '@/entities/page/model/context'
import { Button } from '@/shared/ui/button'
import type { ClosePayload, ConfirmationModalProps } from '@/shared/ui/confirmation-modal'
import { ConfirmationModal } from '@/shared/ui/confirmation-modal'
import { ChevronDown, Loupe, Puzzle, Share } from '@/shared/ui/icons'
import { ModalBase, ModalContainer, ModalHeader } from '@/shared/ui/modal'
import type { FormRef } from '../model/types'
import { Integrations } from './integrations'
import { PageCodeSettings } from './page-code'
import { SafetySettings } from './safety'
import { SeoSettings } from './seo'
import { SocialMediaSettings } from './social-media'
import { SpeedSettings } from './speed'

const tabs = [
  {
    icon: <Loupe className="stroke-current" />,
    title: 'Informações e SEO',
    value: 'seo',
  },
  {
    icon: <Share className="stroke-current" />,
    title: 'Compartilhamento',
    value: 'social-media',
  },
  {
    icon: <Puzzle className="stroke-current" />,
    title: 'Integrações',
    value: 'integrations',
  },
  // {
  //   icon: <Code className="stroke-current" />,
  //   title: 'Javascript e CSS',
  //   value: 'code',
  // },
  // {
  //   icon: <Padlock className="stroke-current" />,
  //   title: 'LGPD & GDPR',
  //   value: 'safety',
  // },
  // {
  //   icon: <Speedometer className="stroke-current" />,
  //   title: 'Velocidade',
  //   value: 'speed',
  // },
]

interface PageSettingsProps {
  tab?: string
}

export const PageSettings = NiceModal.create<PageSettingsProps>(({ tab = 'seo' }) => {
  const formRef = useRef<FormRef | null>(null)
  const [selectedTab, setSelectedTab] = useState(tab)
  const { visible, remove } = useModal()

  const { snapshot: pageSnapshot } = usePageContext()

  async function showConfirmationModalIfIsDirty() {
    if (formRef.current?.isDirty) {
      const modalProps: ConfirmationModalProps = {
        cancelText: 'Continuar aqui',
        confirmText: 'Descartar',
        title: 'Existem alterações não salvas',
      }

      const payload: ClosePayload = await NiceModal.show(ConfirmationModal, modalProps)

      payload.remove()

      return payload.confirm
    }

    return true
  }

  function handleClose() {
    void remove()
  }

  const disableInteraction = pageSnapshot.update.isLoading

  return (
    <ModalBase
      open={visible}
      onClose={() => {
        void (async () => {
          const canClose = await showConfirmationModalIfIsDirty()
          if (!canClose) return
          handleClose()
        })()
      }}
      contentClassName="max-w-[1336px]"
      useTranslation={false}
    >
      <ModalContainer className="h-[649px]">
        <ModalHeader title="Configurações" containerClassName="min-h-[88px]">
          <Button
            className="max-w-[166px]"
            form="page-settings"
            type="submit"
            disabled={disableInteraction}
          >
            Salvar
          </Button>
        </ModalHeader>

        <Tabs.Root
          className="flex h-full"
          value={selectedTab}
          onValueChange={(value) => {
            void (async () => {
              const canClose = await showConfirmationModalIfIsDirty()
              if (!canClose) return
              setSelectedTab(value)
            })()
          }}
        >
          <Tabs.List className="w-1/3 max-w-[329px] bg-gray-200">
            {tabs.map(({ icon, title, value }) => (
              <Tabs.Trigger
                key={value}
                value={value}
                className='flex w-full justify-between border-gray-300 border-b p-6 font-semibold text-black-base text-sm data-[state="active"]:text-primary-500'
                disabled={disableInteraction}
              >
                <div className="flex items-center gap-4">
                  {icon} {title}
                </div>

                <ChevronDown className="-rotate-90 stroke-current" />
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          <div className="custom-scrollbar h-[572px] w-full overflow-y-auto overflow-x-hidden bg-gray-base">
            <Tabs.Content value="seo" className="w-full p-8">
              <SeoSettings ref={formRef} />
            </Tabs.Content>

            <Tabs.Content value="social-media" className="w-full p-8">
              <SocialMediaSettings ref={formRef} />
            </Tabs.Content>

            <Tabs.Content value="integrations" className="w-full p-8">
              <Integrations
                getFormRef={(ref) => {
                  formRef.current = ref
                }}
              />
            </Tabs.Content>

            <Tabs.Content value="code" className="w-full p-8">
              <PageCodeSettings ref={formRef} />
            </Tabs.Content>

            <Tabs.Content value="safety" className="w-full p-8">
              <SafetySettings ref={formRef} />
            </Tabs.Content>

            <Tabs.Content value="speed" className="w-full p-8">
              <SpeedSettings ref={formRef} />
            </Tabs.Content>
          </div>
        </Tabs.Root>
      </ModalContainer>
    </ModalBase>
  )
})
