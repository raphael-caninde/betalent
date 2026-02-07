import { Button, Modal, TextArea } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import type { AxiosError } from 'axios'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useCancelSubscriptionMutation } from '@/services/payments/use-payment-mutation'
import {
  useBuyerPurchasesQuery,
  useSellerBalanceQuery,
} from '@/services/payments/use-payment-query'
import type { ErrorResponse } from '@/shared/api/http-client'
import { cn } from '@/shared/lib/classnames'
import { getErrorMessage } from '@/shared/lib/i18n/get-error-message'
import { appToast } from '@/shared/ui/toast'
import { openDeleteAccountWalletModal } from '@/store/modals/open-modals'

const reasonForExclusion = [
  {
    id: 1,
    value: 'Não estou obtendo os resultados esperados',
    label: 'notExpectedResults',
  },
  {
    id: 2,
    value: 'Encontrei outra ferramenta que atende melhor minhas necessidades',
    label: 'anotherTool',
  },
  {
    id: 3,
    value: 'Dificuldade em usar a plataforma',
    label: 'difficultyPlatform',
  },
  {
    id: 4,
    value: 'Problemas técnicos frequentes',
    label: 'frequentProblems',
  },
  {
    id: 5,
    value: 'Preço muito alto',
    label: 'highPrice',
  },
  {
    id: 6,
    value: 'Outro',
    label: 'other',
  },
]

export const DeleteAccountInfoModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Profile.DeleteAccount.ModalInfo', {
    returnObjects: true,
  })
  const tSelect = translations('Profile.DeleteAccount.ModalInfo.Options', {
    returnObjects: true,
  })

  const [selectedAnswer, setSelectedAnswer] = useState<string>()
  const [answer, setAnswer] = useState<string>()

  const { data: showBalance } = useSellerBalanceQuery()
  const { data: showBuyerPurchases } = useBuyerPurchasesQuery()
  const { mutate: cancelSubscription } = useCancelSubscriptionMutation()

  const onSubmit = useCallback(async () => {
    if (showBalance?.balance) {
      close()
      void openDeleteAccountWalletModal()
      return
    }

    const results = await Promise.all(
      (showBuyerPurchases?.plans || []).map((plan) =>
        cancelSubscription({
          id: plan?.id,
          cancelSubscriptionBody: { reason: answer || selectedAnswer },
        }),
      ),
    )

    const allSuccess = results.every((result: any) => result.isSuccess)

    if (allSuccess) {
      close()

      window.location.href = 'https://cancelamento.clickmax.io/cancelamento'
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
  }, [answer, selectedAnswer])

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="max-h-full gap-8 bg-[#F8F9FA]">
          <Modal.Title>{t.title}</Modal.Title>
          <div className="flex w-full flex-col gap-4">
            {reasonForExclusion.map((reason) => {
              return (
                <button
                  type="button"
                  key={reason.id}
                  className={cn(
                    'w-full cursor-pointer rounded-2xl border border-white bg-white p-4 text-left',
                    {
                      'border-[#3510CA] text-[#3510CA]': selectedAnswer === reason.value,
                    },
                  )}
                  onClick={() => setSelectedAnswer(reason.value)}
                >
                  <span className="text-center font-manrope font-medium text-heading text-sm leading-tight">
                    {tSelect[reason.label as keyof typeof tSelect]}
                  </span>
                </button>
              )
            })}
            {selectedAnswer === 'Outro' && (
              <TextArea
                placeholder={t.placeholderTextArea}
                maxLength={320}
                onChange={(e) => setAnswer(e.target.value)}
              />
            )}
          </div>
          <div className="flex w-full flex-col justify-between gap-4">
            <Modal.Cancel className="w-full">
              <Button onClick={close} className="min-w-full" variant="outlined" size="large">
                {t.cancel}
              </Button>
            </Modal.Cancel>
            <Button
              type="button"
              colorScheme="red"
              className="min-w-full"
              onClick={onSubmit}
              disabled={!selectedAnswer}
              size="large"
            >
              {t.delete}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
