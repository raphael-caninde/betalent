import type { GetOfferCheckout2xx, OfferCheckout2xxAnyOf } from '@clickmax/payments-sdk'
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
import { ProductInfoCustom } from '@/shared/ui/custom-info'
import { DownSellButton } from '@/shared/ui/downsell-button'
import { handleSubmitCheckout } from '../model/handle-submit-checkout'

export type CheckoutOneStepProps = {
  id: string
  offerCheckout?: GetOfferCheckout2xx | null
  offerId?: string
  affiliateHash?: string
  currentPageId?: string | null
  currentPageUrl?: string | null
  createdLead: boolean
}

export const CheckoutOneStep = ({
  id,
  offerCheckout,
  offerId,
  affiliateHash,
  currentPageId,
  currentPageUrl,
  createdLead,
}: CheckoutOneStepProps) => {
  const [isLoading, setIsLoading] = useState(false)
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

  useEffect(() => {
    if (responseErrorPayments) {
      setIdempotencyKey(uuidv4())
    }
  }, [responseErrorPayments])

  return (
    <form className="w-full pt-[39px] md:block">
      <div
        className="flex w-full flex-row p-1"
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
        <div className={cn('flex w-full flex-col gap-8')}>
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
          {isOneClickBuyPersonalData && offerCheckout?.oneClickBuy ? (
            <PersonalDataClickBuyCustom
              handleEdit={handleEditOneClickBuyInfo}
              oneClickBuy={offerCheckout.oneClickBuy}
              requiredAddress={offerCheckout?.requiredAddress}
            />
          ) : (
            <>
              <PersonalDataFormCustom
                ref={personalDataFormRef}
                oneClickBuy={offerCheckout?.oneClickBuy}
                createdLead={createdLead}
              />
              {offerCheckout?.requiredAddress && (
                <AddressFormCustom ref={addressFormRef} oneClickBuy={offerCheckout?.oneClickBuy} />
              )}
            </>
          )}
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

          <DownSellButton configs={configs} />
          {configs.steps.showTerms && (
            <p
              className="mb-2 w-full text-center font-manrope font-medium text-[16px] leading-[150%]"
              style={{
                color: configs.steps.colorTerm,
              }}
            >
              {configs.steps.textTerm}
            </p>
          )}
        </div>
      </div>
    </form>
  )
}
