import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import Spinner from '@/components/atoms/spinner'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import type { Funnel } from '@/services/funnels/funnels-contract'
import { useEditFunnelMutation } from '@/services/funnels/use-funnel-mutation'
import { appToast } from '@/shared/ui/toast'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export type ActiveFunnelModalProps = {
  funnel: Funnel
}

export const ActiveFunnelModal = NiceModal.create(({ funnel }: ActiveFunnelModalProps) => {
  const { t: translations } = useTranslation()
  const t = translations('Funnels', { returnObjects: true })
  const { close, visible } = useSheet()
  const { projectSlug } = useRouterHook()
  const { mutate: mutateToggleActive, isPending } = useEditFunnelMutation()
  const type = funnel.active ? 'Inactive' : 'Active'

  const Icon = funnel.active ? Icons.Dump : Icons.CheckCircleOutline

  const handleClose = () => {
    close()
  }

  const toggleActiveFunnel = () => {
    mutateToggleActive(
      {
        projectSlug,
        funnelSlug: funnel.path,
        data: {
          ...funnel,
          publishTemplate: false,
          active: !funnel.active,
        },
      },
      {
        onSuccess() {
          triggerGTagEvent('click', {
            event_label: 'CTA toggle active',
            event_category: 'funnel',
          })
          appToast.success({
            title: t[type].Toast.title,
            description: t[type].Toast.description,
          })
          handleClose()
          return
        },
      },
    )
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="gap-8">
          <div>
            <Icon />
          </div>
          <Modal.Title>{t[type].title}</Modal.Title>
          <Modal.Description>{t[type].subtitle}</Modal.Description>
          <div className="mt-8 flex justify-between gap-4">
            <Modal.Cancel>
              <Button
                onClick={handleClose}
                className="w-full min-w-[160px] max-w-[160px]"
                size="large"
                variant="outlined"
              >
                {t[type].cancel}
              </Button>
            </Modal.Cancel>
            <Button
              size="large"
              className="w-full min-w-[160px] max-w-[160px]"
              colorScheme={funnel.active ? 'red' : 'primary'}
              onClick={toggleActiveFunnel}
            >
              {isPending ? <Spinner className="h-5 w-5" /> : t[type].button}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
