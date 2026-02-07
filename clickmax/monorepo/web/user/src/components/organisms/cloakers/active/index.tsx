import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import type { Cloaker } from '@/services/cloakers/cloakers-contracts'
import { useEditCloakerMutation } from '@/services/cloakers/use-cloaker-mutation'
import { appToast } from '@/shared/ui/toast'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export const ActiveCloakerModal = NiceModal.create(({ cloaker }: { cloaker: Cloaker }) => {
  {
    const { t: translations } = useTranslation()
    const t = translations('Cloakers.Active', { returnObjects: true })

    const { mutate: editCloaker } = useEditCloakerMutation()

    const { visible, close } = useSheet()

    const { projectSlug } = useRouterHook()

    const handleClose = () => {
      triggerGTagEvent('click', {
        event_label: 'CTA Cancelar',
        event_category: 'cloakers',
      })

      close()
    }

    const activeCloaker = () => {
      editCloaker(
        {
          projectSlug,
          cloakerRoute: cloaker?.route,
          payload: {
            ...cloaker,
            active: true,
          },
        },
        {
          onSuccess: () => {
            triggerGTagEvent('click', {
              event_label: 'CTA ativar',
              event_category: 'cloakers',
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
            <Modal.Description>{t.subtitle}</Modal.Description>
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
                  onClick={() => void activeCloaker()}
                >
                  {t.active}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  }
})
