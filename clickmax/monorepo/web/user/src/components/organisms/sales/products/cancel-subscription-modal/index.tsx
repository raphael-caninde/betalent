import { Button, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import type { AxiosError } from 'axios'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import Spinner from '@/components/atoms/spinner'
import { useSheet } from '@/hook/use-sheet'
import { useCancelSubscriptionMutation } from '@/services/payments/use-payment-mutation'
import type { ErrorResponse } from '@/shared/api/http-client'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { removeWhitespaces } from '@/utils/format-remove-whites-spaces'
import { getErrorMessage } from '@/utils/get-error-message'

export type CancelSubscriptionModalProps = {
  info: {
    id: string
    name: string
  }
}

export const CancelSubscriptionModal = NiceModal.create(
  ({ info }: CancelSubscriptionModalProps) => {
    const { t: translations } = useTranslation()
    const t = translations('Sales.Products.CancelSubscription', {
      returnObjects: true,
    })

    const { visible, close } = useSheet()

    const [name, setName] = useState('')

    const errorMessages = translations('Error', { returnObjects: true })

    const {
      mutate: refoundSaleMutation,
      isSuccess,
      error,
      isPending,
    } = useCancelSubscriptionMutation()

    const errorAxios = error as AxiosError<ErrorResponse>

    const refundSale = () => {
      refoundSaleMutation({
        id: info?.id,
        cancelSubscriptionBody: {},
      })
    }

    useEffect(() => {
      if (isSuccess) {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })
        close()
        return
      }
    }, [isSuccess])

    useEffect(() => {
      if (errorAxios?.code) {
        appToast.error({
          title: '',
          description: getErrorMessage(errorAxios?.code, errorMessages),
        })
      }
    }, [errorAxios?.code, errorMessages])

    return (
      <Modal.Root open={visible} onOpenChange={close}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="gap-8">
            <div>
              <Icons.Refund className="stroke-black-base" />
            </div>
            <Modal.Title className="font-semibold text-[22px]">{t.title}</Modal.Title>
            <Modal.Description className="max-w-[289px] font-medium text-sm">
              {t.subtitle}
            </Modal.Description>
            <div className="mt-8 w-full">
              <Modal.Description asChild>
                <Label htmlFor="name">
                  {t.title1}:{' '}
                  <span className="whitespace-pre-wrap break-words font-bold text-neutral-900 text-sm leading-5">
                    "{removeWhitespaces(info?.name)}"
                  </span>{' '}
                  {t.title2}
                </Label>
              </Modal.Description>
              <Input.Field
                id="name"
                className="mt-4"
                placeholder={t.inputPlaceholder}
                onChange={(e) => setName(e.target.value)}
                version="simple"
              />
            </div>
            <div className="mt-4 flex justify-between gap-4">
              <Modal.Cancel>
                <Button
                  onClick={close}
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
                  onClick={refundSale}
                >
                  {isPending ? <Spinner className="h-5 w-5" /> : t.confirm}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
