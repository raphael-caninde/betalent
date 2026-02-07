import type { OfferCheckout2xxAnyOf } from '@clickmax/payments-sdk'
import { useVisitorData } from '@fingerprintjs/fingerprintjs-pro-react'
import Image from 'next/image'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3'
import type { UseFormReturn } from 'react-hook-form'
import { v4 as uuidv4 } from 'uuid'
import type { ErrorGenerateCheckout } from '@/entities/form/model/generate-checkout'
import { AddressForm } from '@/entities/form/ui/default/address-form'
import { CountdownTimer } from '@/entities/form/ui/default/countdown-timer'
import { PaymentForm } from '@/entities/form/ui/default/payment-form'
import { PersonalDataClickBuy } from '@/entities/form/ui/default/personal-data-click-buy'
import { PersonalDataForm } from '@/entities/form/ui/default/personal-data-form'
import { cn } from '@/shared/lib/classnames'
import { filterUtmParam } from '@/shared/lib/filter-utm-param'
import { useOneClickBuy } from '@/shared/model/use-oneclick-buy'
import { Button } from '@/shared/ui/button'
import * as Icon from '@/shared/ui/icons'
import { ProductInfo } from '@/shared/ui/info'
import { OverlayLoadingModal } from '@/shared/ui/overlay-loading-modal'
import type { CheckoutDefaultProps } from '../model/checkout-type'
import { handleSubmitCheckout } from '../model/handle-submit-checkout'

export const CheckoutMobile = ({
  offerCheckout,
  offerId,
  id,
  affiliateHash,
  currentPageUrl,
}: CheckoutDefaultProps) => {
  const [isLoading, setIsLoading] = useState(false)
  const [steps, setSteps] = useState<'personalData' | 'address' | 'payment'>('personalData')
  const [responsePayments, setResponsePayments] = useState<OfferCheckout2xxAnyOf | undefined>(
    undefined,
  )
  const [responseErrorPayments, setResponseErrorPayments] = useState<
    ErrorGenerateCheckout | undefined
  >(undefined)
  const [idempotencyKey, setIdempotencyKey] = useState<string | undefined>()

  const { isOneClickBuyPersonalData, setIsOneClickBuyPersonalData } = useOneClickBuy()
  const { executeRecaptcha } = useGoogleReCaptcha()
  const { getData } = useVisitorData(
    {},
    {
      immediate: false,
    },
  )

  const currentPurchaseId = idempotencyKey || id

  const router = useRouter()
  const { utm_source, utm_medium, utm_campaign, utm_term, utm_content } = router.query

  const personalDataFormRef = useRef<UseFormReturn>()
  const addressFormRef = useRef<UseFormReturn>()
  const paymentFormRef = useRef<UseFormReturn>()

  const initialTime = 600

  const handleEditOneClickBuyInfo = () => {
    setIsOneClickBuyPersonalData(false)
  }

  const handleSubmit = async () => {
    await handleSubmitCheckout({
      affiliateHash,
      offerId,
      setIsLoading,
      personalDataFormRef,
      addressFormRef,
      paymentFormRef,
      purchaseId: currentPurchaseId,
      oneClickBuyInfo: offerCheckout?.oneClickBuy,
      setResponseErrorPayments,
      setResponsePayments,
      showOneClickBuyInfo: isOneClickBuyPersonalData,
      fingerprintGetData: getData,
      executeRecaptcha,
      utm: {
        utmCampaign: filterUtmParam(utm_campaign),
        utmContent: filterUtmParam(utm_content),
        utmMedium: filterUtmParam(utm_medium),
        utmSource: filterUtmParam(utm_source),
        utmTerm: filterUtmParam(utm_term),
      },
      currentPageUrl,
    })
  }

  const handleNextStep = async () => {
    try {
      if (isOneClickBuyPersonalData) {
        switch (steps) {
          case 'personalData':
            setSteps('payment')
            break
          case 'payment':
            await paymentFormRef.current?.trigger()
            if (paymentFormRef.current?.formState.isValid) {
              await handleSubmit()
            }
            break
        }
      } else {
        switch (steps) {
          case 'personalData':
            if (personalDataFormRef.current) {
              await personalDataFormRef.current.trigger()
              if (personalDataFormRef.current.formState.isValid) {
                if (offerCheckout?.requiredAddress === false) {
                  setSteps('payment')
                } else {
                  setSteps('address')
                }
              }
            }
            break
          case 'address':
            await addressFormRef.current?.trigger()
            if (addressFormRef.current?.formState.isValid) {
              setSteps('payment')
            }
            break
          case 'payment':
            await paymentFormRef.current?.trigger()
            if (paymentFormRef.current?.formState.isValid) {
              await handleSubmit()
            }
            break
        }
      }
    } catch (_error) {
      return
    }
  }

  const handleBackStep = () => {
    if (steps === 'payment') {
      if (isOneClickBuyPersonalData) {
        setSteps('personalData')
      } else {
        setSteps('address')
      }
    } else if (steps === 'address') {
      setSteps('personalData')
    }
  }

  useEffect(() => {
    if (responseErrorPayments) {
      setIdempotencyKey(uuidv4())
    }
  }, [responseErrorPayments])

  return (
    <div className="block w-full max-w-5xl pt-[39px] md:hidden">
      {offerCheckout?.coverImage && (
        <div className="relative mb-6 aspect-[20/5] min-w-full overflow-hidden rounded-2xl">
          <Image src={offerCheckout?.coverImage} className="object-cover" alt="banner-top" fill />
        </div>
      )}

      <div className="flex w-full flex-col gap-6">
        {offerCheckout?.showTimer && <CountdownTimer initialTime={initialTime} />}

        {steps !== 'personalData' && (
          <button
            type="button"
            className="flex items-center gap-2 font-manrope font-medium text-primary-700 text-sm leading-[120%]"
            onClick={handleBackStep}
          >
            <Icon.ArrowLeft /> Voltar
          </button>
        )}
        {steps === 'personalData' && (
          <ProductInfo
            size="medium"
            product={{
              image: offerCheckout?.thumbnailImage,
              installment: offerCheckout?.methods?.credit?.installments,
              newPrice: offerCheckout?.newPrice || 0,
              originalPrice: offerCheckout?.originalPrice || 0,
              name: offerCheckout?.name || '',
              gracePeriod: offerCheckout?.methods?.recurrence?.gracePeriod,
            }}
            isRecurrent={offerCheckout?.isRecurrent}
          />
        )}

        <div
          className={cn('hidden flex-col gap-6', {
            flex: steps === 'personalData',
          })}
        >
          {isOneClickBuyPersonalData && offerCheckout?.oneClickBuy ? (
            <PersonalDataClickBuy
              handleEdit={handleEditOneClickBuyInfo}
              oneClickBuy={offerCheckout.oneClickBuy}
              className="bg-white"
            />
          ) : (
            <PersonalDataForm ref={personalDataFormRef} oneClickBuy={offerCheckout?.oneClickBuy} />
          )}

          <Button
            onClick={() => {
              void handleNextStep()
            }}
          >
            Continuar
          </Button>
        </div>
        <div
          className={cn('hidden flex-col gap-6', {
            flex: steps === 'address',
          })}
        >
          {offerCheckout?.requiredAddress && (
            <AddressForm ref={addressFormRef} oneClickBuy={offerCheckout?.oneClickBuy} />
          )}

          <Button
            onClick={() => {
              void handleNextStep()
            }}
          >
            Continuar
          </Button>
        </div>
        <div className={cn('hidden', { block: steps === 'payment' })}>
          <PaymentForm
            offerCheckout={offerCheckout}
            responseCheckout={responsePayments}
            responseErrorPayments={responseErrorPayments}
            handleSubmit={handleSubmit}
            ref={paymentFormRef}
            affiliateHash={affiliateHash}
            isLoading={isLoading}
          />
        </div>
      </div>

      <OverlayLoadingModal
        show={isLoading}
        paymentType={paymentFormRef?.current?.getValues()?.paymentType}
      />
    </div>
  )
}
