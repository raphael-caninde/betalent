import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import type { AxiosError } from 'axios'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import Spinner from '@/components/atoms/spinner'
import { useSheet } from '@/hook/use-sheet'
import { useIntegrationsEditMutation } from '@/services/integrations/use-integrations-mutations'
import type { ErrorResponse } from '@/shared/api/http-client'
import { appToast } from '@/shared/ui/toast'
import { getErrorMessage } from '@/utils/get-error-message'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export type IntegrationInactiveModalProps = {
  info: {
    id: string
    type: string
  }
}

export const IntegrationInactiveModal = NiceModal.create(
  ({ info }: IntegrationInactiveModalProps) => {
    const { t: translations } = useTranslation()
    const t = translations('Integrations.Inactive', { returnObjects: true })
    const errorMessages = translations('Error', { returnObjects: true })

    const { visible, close } = useSheet()

    const { isSuccess, isPending, error, mutate } = useIntegrationsEditMutation()

    const handleClose = () => {
      triggerGTagEvent('click', {
        event_label: 'CTA fechar',
        event_category: 'webhooks',
      })
      close()
    }

    const inactiveIntegration = () => {
      mutate({ active: false, integrationId: info?.id, type: info?.type })
    }

    const errorAxios = error as AxiosError<ErrorResponse>

    useEffect(() => {
      if (isSuccess) {
        triggerGTagEvent('click', {
          event_label: 'CTA inativar',
          event_category: 'webhooks',
        })
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })

        handleClose()
        return
      }
    }, [isSuccess, t.Toast.description, t.Toast.title])

    useEffect(() => {
      if (errorAxios?.code) {
        appToast.error({
          title: '',
          description: getErrorMessage(errorAxios?.code, errorMessages),
        })
      }
    }, [errorAxios?.code, errorMessages])

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="gap-8">
            <div>
              <Icons.Minus />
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
                  colorScheme="red"
                  className="w-full min-w-[160px] max-w-[160px]"
                  disabled={isPending}
                  onClick={inactiveIntegration}
                >
                  {isPending ? <Spinner className="h-5 w-5" /> : t.inactive}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
