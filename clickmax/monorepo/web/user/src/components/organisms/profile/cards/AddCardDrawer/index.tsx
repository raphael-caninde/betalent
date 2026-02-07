import { Button, Input, Label } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import CreditCard from '@/components/atoms/credit-card'
import useCreditCardInfo from '@/hook/use-credit-card-info'
import { useSheet } from '@/hook/use-sheet'
import type { CreditCardData } from '@/repository/gateway-repository'
import ProfileSchema from '@/schemas/profile'
import {
  useCreateCardMutation,
  useGenerateCardHash,
  useTokenizeCardMutation,
} from '@/services/payments/use-payment-mutation'
import { useUserQuery } from '@/services/user/use-user-query'
import { Sheet, SheetContent, SheetHeader } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'
import { formatCardNumber } from '@/utils/format-card-number'
import { validateCreditCard } from '@/utils/validate-credit-card'

export const AddCardDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Profile.Drawers.AddCreditCard', {
    returnObjects: true,
  })

  const { cardInfo, getCardInfo } = useCreditCardInfo()

  const [onFocusCVV, setOnFocusCVV] = useState(false)
  const [creditCardError, setCreditCardError] = useState<boolean | undefined>(undefined)

  const { data: user } = useUserQuery()

  const { mutateAsync: generateCardHashInternal, isPending: isPendingGenerateCardHash } =
    useGenerateCardHash()

  const { mutateAsync: tokenizeCard, isPending: isPendingTokenizeCard } = useTokenizeCardMutation()

  const { mutateAsync: createCard, isPending: isPendingCreateCard } = useCreateCardMutation()

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(ProfileSchema.payment),
    mode: 'all',
  })

  const documentCard = watch('cpfCnpjHolder')
  const isCNPJCreditCard = documentCard?.replace(/\D/g, '').length > 11

  interface FormData {
    validity: string
    cardName: string
    cpfCnpjHolder: string
    cardNumber: string
    cvv: string
  }

  const onSubmit = handleSubmit(async (payload: FormData) => {
    await generateCardHashInternal(
      {},
      {
        onSuccess: (data) => {
          const gateway = data?.find((dataGateway) => dataGateway.gateway === 'iopay')

          if (!gateway) return

          const cardNumber = payload.cardNumber.replace(/\s/g, '')
          const firstDigits = cardNumber.substring(0, 4)
          const expirationMonth = Number(payload.validity.split('/')[0])
          const expirationYear = 2000 + Number(payload.validity.split('/')[1])
          const name = `${user?.profile.firstName || ''} ${user?.profile.lastName || ''}`

          const combinedData: CreditCardData = {
            name: name,
            email: user?.profile.email || '',
            documentNumber: documentCard.replace(/\D/g, ''),
            cardName: payload.cardName,
            cardNumber,
            cvv: payload.cvv,
          }

          void tokenizeCard(
            {
              gateway: gateway.gateway,
              token: gateway.token,
              endpointUrl: gateway.endpointUrl,
              combinedData,
              firstDigits,
              expirationMonth,
              expirationYear,
            },
            {
              onSuccess: ({ card }) => {
                void createCard(
                  { token: card.cardId },
                  {
                    onSuccess: () => {
                      close()
                      appToast.success({
                        title: t.Toast.title,
                        description: t.Toast.description,
                      })
                    },
                  },
                )

                close()
              },
            },
          )
        },
      },
    )
  })

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent
        side="right"
        className="flex h-full flex-col items-start justify-start rounded-none bg-[#fff] sm:max-w-[470px]"
      >
        <SheetHeader className="pb-12 font-semibold text-base text-primary-800 md:text-xl">
          {t.title}
        </SheetHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void onSubmit()
          }}
          className="flex flex-col gap-4"
        >
          <CreditCard
            cardName={watch('cardName')}
            cardNumber={watch('cardNumber')}
            expiryDate={watch('validity')}
            cvv={watch('cvv')}
            rotateCard={onFocusCVV}
          />
          <div className="flex w-full flex-wrap gap-4">
            <div className="flex w-full flex-wrap gap-4">
              <Label className="font-manrope font-semibold text-sm" htmlFor="cardName">
                {t.name}
              </Label>
              <Input.Field
                error={'cardName' in errors}
                placeholder={t.name}
                {...register('cardName')}
              />
            </div>
            <div className="flex w-full flex-wrap gap-4">
              <Label className="font-manrope font-semibold text-sm" htmlFor="cpfCnpjHolder">
                {t.cpf}
              </Label>
              <Input.Pattern
                error={'cpfCnpjHolder' in errors}
                name="cpfCnpjHolder"
                format={isCNPJCreditCard ? '##.###.###/####-##' : '###.###.###-###'}
                placeholder="000.000.000-00"
                onChange={(event) => setValue('cpfCnpjHolder', event.target.value)}
              />
            </div>
            <div className="flex justify-between gap-4">
              <div className="flex w-full max-w-[672.59px] flex-wrap gap-4">
                <Label className="font-manrope font-semibold text-sm" htmlFor="cardNumber">
                  {t.numberCard}
                </Label>
                <Input.Pattern
                  error={creditCardError}
                  name="cardNumber"
                  format={
                    formatCardNumber(cardInfo?.lenghts, cardInfo?.gaps) || '#### #### #### ####'
                  }
                  placeholder="0000 0000 0000 0000"
                  onChange={(event) => {
                    setValue('cardNumber', event.target.value)
                    void getCardInfo(event.target.value)
                    setCreditCardError(validateCreditCard(watch('cardNumber'), cardInfo?.lenghts))
                  }}
                />
              </div>
              <div className="flex flex-wrap gap-4 md:max-w-[104px]">
                <Label className="font-manrope font-semibold text-sm" htmlFor="validity">
                  {t.validity}
                </Label>
                <Input.Pattern
                  error={'validity' in errors}
                  format="##/##"
                  mask="_"
                  placeholder="MM/AA"
                  className="text-center"
                  {...register('validity')}
                />
              </div>
              <div className="flex flex-wrap gap-4 md:max-w-[76px]">
                <Label className="font-manrope font-semibold text-sm" htmlFor="cvv">
                  CVV
                </Label>
                <Input.Pattern
                  error={'cvv' in errors}
                  onFocus={() => setOnFocusCVV(true)}
                  format={'#'.repeat(cardInfo?.cvv || 3)}
                  mask="_"
                  placeholder={'0'.repeat(cardInfo?.cvv || 3)}
                  {...register('cvv')}
                  onBlur={() => setOnFocusCVV(false)}
                />
              </div>
            </div>
          </div>
          <Button
            type="submit"
            className="m-auto mt-20 flex max-w-[266px] items-center justify-center"
            disabled={isPendingCreateCard || isPendingTokenizeCard || isPendingGenerateCardHash}
            isLoading={isPendingCreateCard || isPendingTokenizeCard || isPendingGenerateCardHash}
          >
            {t.create}
          </Button>
          <Button variant="outlined" className="m-auto min-w-[266px]" onClick={close}>
            {t.cancel}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  )
})
