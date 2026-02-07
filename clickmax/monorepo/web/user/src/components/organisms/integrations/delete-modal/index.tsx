import { Button, Icons, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import type { AxiosError } from 'axios'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Spinner from '@/components/atoms/spinner'
import { useSheet } from '@/hook/use-sheet'
import { useIntegrationsDeleteMutation } from '@/services/integrations/use-integrations-mutations'
import type { ErrorResponse } from '@/shared/api/http-client'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { removeWhitespaces } from '@/utils/format-remove-whites-spaces'
import { getErrorMessage } from '@/utils/get-error-message'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export type IntegrationsDeleteModalProps = {
  info: {
    name: string
    integrationId: string
    type: string
  }
}

export const IntegrationsDeleteModal = NiceModal.create(
  ({ info }: IntegrationsDeleteModalProps) => {
    const { t: translations } = useTranslation()
    const t = translations('Integrations.Delete', { returnObjects: true })
    const errorMessages = translations('Error', { returnObjects: true })

    const [name, setName] = useState('')

    const { visible, close } = useSheet()

    const { isSuccess, isPending, error, mutate } = useIntegrationsDeleteMutation()

    const errorAxios = error as AxiosError<ErrorResponse>

    const handleClose = () => {
      triggerGTagEvent('click', {
        event_label: 'CTA fechar',
        event_category: 'integrations',
      })
      close()
    }

    const deletePage = () => {
      mutate({
        integrationId: info.integrationId,
        type: info.type,
      })
      /*  const { isSuccess, error } = await globalActions.integration.delete({
      integrationId: info.integrationId,
      type: info.type,
    }) */
    }

    useEffect(() => {
      if (isSuccess) {
        triggerGTagEvent('click', {
          event_label: 'CTA deletar',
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
              <Icons.Dump />
            </div>
            <Modal.Title>{t.title}</Modal.Title>
            <Modal.Description>{t.subtitle}</Modal.Description>
            <div className="mt-8 w-full">
              <Modal.Description asChild>
                <Label htmlFor="name">
                  {t.text1}{' '}
                  <span className="whitespace-pre-wrap break-words font-bold text-sm leading-5">
                    &apos;{removeWhitespaces(info?.name)}&apos;
                  </span>{' '}
                  {t.text2}
                </Label>
              </Modal.Description>
              <Input.Field
                id="name"
                className="mt-4"
                placeholder={t.inputPlaceholder}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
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
                  className={cn('w-full min-w-[160px] max-w-[160px]', {
                    'hover:bg-gray-100':
                      removeWhitespaces(name) !== removeWhitespaces(info?.name) || isPending,
                  })}
                  colorScheme="red"
                  disabled={removeWhitespaces(name) !== removeWhitespaces(info?.name) || isPending}
                  onClick={deletePage}
                >
                  {isPending ? <Spinner className="h-5 w-5" /> : t.delete}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
