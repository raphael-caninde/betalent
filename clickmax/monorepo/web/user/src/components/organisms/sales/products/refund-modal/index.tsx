import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import type { AxiosError } from 'axios'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import { useRefundTransactionMutation } from '@/services/payments/use-payment-mutation'
import type { ErrorResponse } from '@/shared/api/http-client'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { getErrorMessage } from '@/utils/get-error-message'

export type RefundModalProps = {
  info: {
    id: string
    name: string
  }
}

export const RefundModal = NiceModal.create(({ code }: { code: string }) => {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Products.Refund', {
    returnObjects: true,
  })

  const { visible, close } = useSheet()

  const errorMessages = translations('Error', { returnObjects: true })

  const {
    mutateAsync: refoundTransactionMutation,
    error,
    isPending,
  } = useRefundTransactionMutation()

  const errorAxios = error as AxiosError<ErrorResponse>

  const refundSale = async () => {
    await refoundTransactionMutation(
      {
        id: code,
      },
      {
        onSuccess: () => {
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })
          close()
        },
        onError: () => {
          appToast.error({
            title: '',
            description: getErrorMessage(errorAxios?.code, errorMessages),
          })
          close()
        },
      },
    )
  }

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
          <div className="mt-8 flex justify-between gap-4">
            <Modal.Cancel>
              <Button
                onClick={close}
                className="w-full min-w-[160px] max-w-[160px] outline-none"
                size="large"
                variant="outlined"
              >
                {t.cancel}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size="large"
                className={cn('w-full min-w-[160px] max-w-[160px]')}
                colorScheme="red"
                onClick={refundSale}
                isLoading={isPending}
                disabled={isPending}
              >
                {t.confirm}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
