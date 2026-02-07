import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useNavigate } from '@tanstack/react-router'
import type { AxiosError } from 'axios'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useCancelSubscriptionMutation } from '@/services/payments/use-payment-mutation'
import { useBuyerPurchasesQuery } from '@/services/payments/use-payment-query'
import { useLogoutMutation } from '@/services/user/use-user-mutations'
import type { ErrorResponse } from '@/shared/api/http-client'
import { getErrorMessage } from '@/shared/lib/i18n/get-error-message'
import { appToast } from '@/shared/ui/toast'

export const DeleteAccountModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Profile.DeleteAccount.DeleteModal', {
    returnObjects: true,
  })

  const { data: showBuyerPurchases } = useBuyerPurchasesQuery()
  const { mutate: cancelSubscription, isPending } = useCancelSubscriptionMutation()
  const { mutate: logout, isSuccess: isSuccessLogout } = useLogoutMutation()
  const navigation = useNavigate()

  const onSubmit = async () => {
    const results = await Promise.all(
      (showBuyerPurchases?.plans || []).map((plan) =>
        cancelSubscription({
          id: plan?.id,
          cancelSubscriptionBody: { reason: 'answer || selectedAnswer ' },
        }),
      ),
    )

    const allSuccess = results.every((result: any) => result.isSuccess)

    if (allSuccess) {
      close()
      logout()
    } else {
      results.forEach(({ isSuccess, error }: any) => {
        if (!isSuccess) {
          appToast.error({
            title: 'Oops',
            description: getErrorMessage(
              (error as AxiosError<ErrorResponse>).response?.data.code || '',
            ),
          })
        }
      })
    }
  }

  useEffect(() => {
    if (isSuccessLogout) {
      window.location.replace('/login')
    }
  }, [isSuccessLogout, navigation])

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <Icons.Leads width={42} height={42} />
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description>{t.description}</Modal.Description>
          <div className="mt-8 flex justify-between gap-4">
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
            <Button
              size="large"
              className="min-w-[160px] bg-[#A81914]"
              onClick={onSubmit}
              isLoading={isPending}
              disabled={isPending}
            >
              {t.delete}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
