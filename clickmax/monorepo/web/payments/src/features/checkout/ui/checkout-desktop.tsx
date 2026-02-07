import type { OfferCheckout2xxAnyOf } from '@clickmax/payments-sdk'
import { useVisitorData } from '@fingerprintjs/fingerprintjs-pro-react'
import Image from 'next/image'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3'
import type { UseFormReturn } from 'react-hook-form'
import { v4 as uuidv4 } from 'uuid'
import type { ErrorGenerateCheckout } from '@/entities/form/model/generate-checkout'
import { PersonalDataForm } from '@/entities/form/ui/default//personal-data-form'
import { AddressForm } from '@/entities/form/ui/default/address-form'
import { CountdownTimer } from '@/entities/form/ui/default/countdown-timer'
import { PaymentForm } from '@/entities/form/ui/default/payment-form'
import { PersonalDataClickBuy } from '@/entities/form/ui/default/personal-data-click-buy'
import { cn } from '@/shared/lib/classnames'
import { filterUtmParam } from '@/shared/lib/filter-utm-param'
import { useOneClickBuy } from '@/shared/model/use-oneclick-buy'
import { ProductInfo } from '@/shared/ui/info'
import { OverlayLoadingModal } from '@/shared/ui/overlay-loading-modal'
import type { CheckoutDefaultProps } from '../model/checkout-type'
import { handleSubmitCheckout } from '../model/handle-submit-checkout'

export const CheckoutDesktop = ({
  offerCheckout,
  offerId,
  id,
  affiliateHash,
  currentPageUrl,
}: CheckoutDefaultProps) => {
  const [isLoading, setIsLoading] = useState(false)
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
  const router = useRouter()
  const { utm_source, utm_medium, utm_campaign, utm_term, utm_content } = router.query

  const personalDataFormRef = useRef<UseFormReturn>()
  const addressFormRef = useRef<UseFormReturn>()
  const paymentFormRef = useRef<UseFormReturn>()

  const hasSideImage = offerCheckout?.sideImage !== undefined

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
      setResponseErrorPayments,
      setResponsePayments,
      showOneClickBuyInfo: isOneClickBuyPersonalData,
      oneClickBuyInfo: offerCheckout?.oneClickBuy,
      executeRecaptcha,
      fingerprintGetData: getData,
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

  useEffect(() => {
    if (responseErrorPayments) {
      setIdempotencyKey(uuidv4())
    }
  }, [responseErrorPayments])

  return (
    <form className="hidden w-full max-w-5xl pt-[39px] md:block">
      {offerCheckout?.coverImage && (
        <Image
          src={offerCheckout?.coverImage || ''}
          className={cn(
            'h-[280px] w-full rounded-2xl',
            hasSideImage ? 'object-cover' : 'm-auto mb-6 h-[280px] max-w-[800px] object-contain',
          )}
          alt="banner-top"
          width={800}
          height={280}
        />
      )}

      <div
        className={cn('flex w-full flex-row gap-6', {
          'justify-center': !hasSideImage,
        })}
      >
        <div
          className={cn('flex w-full max-w-[572px] flex-col gap-6', {
            'max-w-[800px]': !hasSideImage,
          })}
        >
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
          {isOneClickBuyPersonalData && offerCheckout?.oneClickBuy ? (
            <PersonalDataClickBuy
              handleEdit={handleEditOneClickBuyInfo}
              oneClickBuy={offerCheckout.oneClickBuy}
              className="bg-white"
            />
          ) : (
            <>
              <PersonalDataForm
                ref={personalDataFormRef}
                oneClickBuy={offerCheckout?.oneClickBuy}
              />
              {offerCheckout?.requiredAddress && (
                <AddressForm ref={addressFormRef} oneClickBuy={offerCheckout?.oneClickBuy} />
              )}
            </>
          )}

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
        <div
          className={cn('hidden w-full max-w-[424px] flex-col gap-6', {
            flex: hasSideImage,
          })}
        >
          {offerCheckout?.showTimer && <CountdownTimer initialTime={initialTime} />}
          {offerCheckout?.sideImage && (
            <Image
              src={offerCheckout?.sideImage || ''}
              className="mb-6 h-[880px] w-full rounded-2xl object-cover"
              alt="banner-right"
              width={424}
              height={880}
            />
          )}
        </div>
      </div>
      <OverlayLoadingModal
        show={isLoading}
        paymentType={paymentFormRef?.current?.getValues()?.paymentType}
      />
    </form>
  )
}
