import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import Spinner from '@/components/atoms/spinner'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import type { Funnel } from '@/services/funnels/funnels-contract'
import { useDuplicateFunnelMutation } from '@/services/funnels/use-funnel-mutation'
import { appToast } from '@/shared/ui/toast'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export type DuplicateFunnelModalProps = {
  funnel: Funnel
}

export const DuplicateFunnelModal = NiceModal.create(({ funnel }: DuplicateFunnelModalProps) => {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Duplicate', { returnObjects: true })
  const { visible, close } = useSheet()
  const { projectSlug } = useRouterHook()
  const { mutateAsync: duplicate, isPending } = useDuplicateFunnelMutation()

  const handleClose = () => close()

  const handleDuplicate = async () => {
    await duplicate(
      {
        projectSlug,
        funnel: {
          ...funnel,
          category: funnel?.category || 'basic',
        },
      },
      {
        onSuccess: () => {
          triggerGTagEvent('click', {
            event_label: 'CTA duplicate',
            event_category: 'funnels',
          })
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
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
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <div>
            <Icons.CheckCircleOutline />
          </div>
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description>{t.subtitle1}</Modal.Description>
          <div className="mt-8 flex justify-between gap-4">
            <Modal.Cancel>
              <Button
                onClick={handleClose}
                className="w-full min-w-[160px] max-w-[160px]"
                size="large"
                variant="outlined"
              >
                {t.cancel}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size="large"
                className="w-full min-w-[160px] max-w-[160px]"
                disabled={isPending}
                onClick={handleDuplicate}
              >
                {isPending ? <Spinner className="h-5 w-5" /> : t.duplicate}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
