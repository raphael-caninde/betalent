import type { OfferCheckout2xxAnyOf } from '@clickmax/payments-sdk'
import { useVisitorData } from '@fingerprintjs/fingerprintjs-pro-react'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3'
import type { UseFormReturn } from 'react-hook-form'
import { v4 as uuidv4 } from 'uuid'
import type { ErrorGenerateCheckout } from '@/entities/form/model/generate-checkout'
import { AddressFormCustom } from '@/entities/form/ui/custom/address-form-custom'
import { PaymentFormCustom } from '@/entities/form/ui/custom/payment-form-custom'
import { PersonalDataClickBuyCustom } from '@/entities/form/ui/custom/personal-data-click-buy-custom'
import { PersonalDataFormCustom } from '@/entities/form/ui/custom/personal-data-form-custom'
import { cn } from '@/shared/lib/classnames'
import { filterUtmParam } from '@/shared/lib/filter-utm-param'
import { useConfigs } from '@/shared/model/use-configs'
import { useOneClickBuy } from '@/shared/model/use-oneclick-buy'
import { useOrderBump } from '@/shared/model/use-order-bump'
import { ButtonCustom } from '@/shared/ui/button-custom'
import { ProductInfoCustom } from '@/shared/ui/custom-info'
import { DownSellButton } from '@/shared/ui/downsell-button'
import * as Icon from '@/shared/ui/icons'
import { StepperCustom } from '@/shared/ui/stepper-custom'
import { handleSubmitCheckout } from '../model/handle-submit-checkout'
import type { CheckoutOneStepProps } from './checkout-one-step'

export const CheckoutThreeStep = ({
  offerCheckout,
  offerId,
  id,
  affiliateHash,
  currentPageId,
  currentPageUrl,
  createdLead,
}: CheckoutOneStepProps) => {
  const [isLoading, setIsLoading] = useState(false)
  const [steps, setSteps] = useState<'personalData' | 'address' | 'payment'>('personalData')
  const [responsePayments, setResponsePayments] = useState<OfferCheckout2xxAnyOf | undefined>(
    undefined,
  )
  const [responseErrorPayments, setResponseErrorPayments] = useState<
    ErrorGenerateCheckout | undefined
  >(undefined)
  const [idempotencyKey, setIdempotencyKey] = useState<string | undefined>()

  const currentPurchaseId = idempotencyKey || id

  const { isOneClickBuyPersonalData, setIsOneClickBuyPersonalData } = useOneClickBuy()
  const { executeRecaptcha } = useGoogleReCaptcha()
  const { getData } = useVisitorData(
    {},
    {
      immediate: false,
    },
  )

  const { configs } = useConfigs()
  const { orderBumpIds } = useOrderBump()
  const router = useRouter()

  const { utm_source, utm_medium, utm_campaign, utm_term, utm_content } = router.query

  const personalDataFormRef = useRef<UseFormReturn>()
  const addressFormRef = useRef<UseFormReturn>()
  const paymentFormRef = useRef<UseFormReturn>()

  const handleEditOneClickBuyInfo = () => {
    setIsOneClickBuyPersonalData(false)
  }

  const handleSubmit = async () => {
    await handleSubmitCheckout({
      affiliateHash,
      offerId: offerId || '',
      setIsLoading,
      personalDataFormRef,
      addressFormRef,
      paymentFormRef,
      purchaseId: currentPurchaseId,
      oneClickBuyInfo: offerCheckout?.oneClickBuy,
      setResponseErrorPayments,
      setResponsePayments,
      showOneClickBuyInfo: isOneClickBuyPersonalData,
      orderBumpIds,
      isCustom: true,
      fingerprintGetData: getData,
      executeRecaptcha,
      utm: {
        utmCampaign: filterUtmParam(utm_campaign),
        utmContent: filterUtmParam(utm_content),
        utmMedium: filterUtmParam(utm_medium),
        utmSource: filterUtmParam(utm_source),
        utmTerm: filterUtmParam(utm_term),
      },
      currentPageId,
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
        }
      } else {
        switch (steps) {
          case 'personalData':
            if (personalDataFormRef.current) {
              await personalDataFormRef.current?.trigger()
              if (personalDataFormRef.current?.formState.isValid) {
                setSteps('address')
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
    if (typeof window !== 'undefined') {
      const builderPath = 'page-builder-v2.clickmax'
      const isInsideEditor = window.location.ancestorOrigins
        ? Array.from(window.location.ancestorOrigins).some((url) => url.includes(builderPath))
        : document.referrer.includes(builderPath)

      if (configs?.steps.preview === '1/3' && isInsideEditor) {
        setSteps('personalData')
      } else if (configs?.steps.preview === '2/3' && isInsideEditor) {
        setSteps('address')
      } else if (configs?.steps.preview === '3/3' && isInsideEditor) {
        setSteps('payment')
      }
    }
  }, [configs?.steps.preview])

  useEffect(() => {
    if (responseErrorPayments) {
      setIdempotencyKey(uuidv4())
    }
  }, [responseErrorPayments])

  return (
    <div className="mb-4 block w-full">
      <div
        className="flex w-full flex-col pb-5"
        style={{
          background: configs.general.background.color,
          borderBottom: configs.general.border.borderBottom,
          borderLeft: configs.general.border.borderLeft,
          borderTop: configs.general.border.borderTop,
          borderRight: configs.general.border.borderRight,
          borderColor: configs.general.border.borderColor,
          borderStyle: configs.general.border.borderStyle,
          borderWidth: configs.general.border.borderWidth,
          borderBottomLeftRadius: configs.general.borderRadius.bottomLeft,
          borderBottomRightRadius: configs.general.borderRadius.bottomRight,
          borderTopLeftRadius: configs.general.borderRadius.topLeft,
          borderTopRightRadius: configs.general.borderRadius.topRight,
          boxShadow: `${configs.general.shadow.shadowX} ${configs.general.shadow.shadowY} ${configs.general.shadow.shadowBlur}  ${configs.general.shadow.shadowColor}`,
        }}
      >
        <StepperCustom step={steps} requiredAddress={offerCheckout?.requiredAddress} />

        {steps !== 'personalData' && (
          <button
            type="button"
            className="mt-1 ml-4 flex items-center gap-2 font-manrope font-medium text-sm leading-[120%]"
            style={{
              fontFamily: configs.steps.returnButton.fontFamily,
              fontSize: configs.steps.returnButton.fontSize,
              color: configs.steps.returnButton.color,
            }}
            onClick={handleBackStep}
          >
            <Icon.ArrowLeft
              style={{
                width: configs.steps.returnButton.iconSize,
                height: configs.steps.returnButton.iconSize,
              }}
            />
            Voltar
          </button>
        )}

        {steps === 'personalData' && (
          <ProductInfoCustom
            product={{
              image: offerCheckout?.thumbnailImage,
              installment: offerCheckout?.methods?.credit?.installments,
              newPrice: offerCheckout?.newPrice || 0,
              originalPrice: offerCheckout?.originalPrice || 0,
              name: offerCheckout?.name || '',
              gracePeriod: offerCheckout?.methods.recurrence?.gracePeriod,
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
            <PersonalDataClickBuyCustom
              handleEdit={handleEditOneClickBuyInfo}
              oneClickBuy={offerCheckout.oneClickBuy}
              requiredAddress={offerCheckout?.requiredAddress}
            />
          ) : (
            <PersonalDataFormCustom
              ref={personalDataFormRef}
              oneClickBuy={offerCheckout?.oneClickBuy}
              createdLead={createdLead}
            />
          )}

          <div className="px-6">
            <ButtonCustom
              onClick={() => {
                void handleNextStep()
              }}
            >
              Continuar
            </ButtonCustom>
          </div>
        </div>
        <div
          className={cn('hidden flex-col gap-6', {
            flex: steps === 'address',
          })}
        >
          {offerCheckout?.requiredAddress && (
            <AddressFormCustom ref={addressFormRef} oneClickBuy={offerCheckout?.oneClickBuy} />
          )}

          <div className="px-6">
            <ButtonCustom
              onClick={() => {
                void handleNextStep()
              }}
            >
              Continuar
            </ButtonCustom>
          </div>
        </div>
        <div className={cn('hidden', { block: steps === 'payment' })}>
          {offerCheckout && (
            <PaymentFormCustom
              offerCheckout={offerCheckout}
              responseCheckout={responsePayments}
              responseErrorPayments={responseErrorPayments}
              handleSubmit={handleSubmit}
              ref={paymentFormRef}
              loading={isLoading}
              affiliateHash={affiliateHash}
            />
          )}
        </div>

        <DownSellButton configs={configs} className="mt-3" />

        {configs.steps.showTerms && (
          <p
            className="mt-2 w-full text-center font-manrope font-medium text-[16px] leading-[150%]"
            style={{
              color: configs.steps.colorTerm,
            }}
          >
            {configs.steps.textTerm}
          </p>
        )}
      </div>
    </div>
  )
}
