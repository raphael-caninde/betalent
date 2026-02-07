import type { GetOfferCheckout2xx, OfferCheckout2xxAnyOf } from '@clickmax/payments-sdk'
import type { GetDataOptions, VisitorData } from '@fingerprintjs/fingerprintjs-pro-react'
import type { Dispatch, MutableRefObject, SetStateAction } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import type { UTMProps } from '@/entities/form/lib/utm-types'
import type { ErrorGenerateCheckout } from '@/entities/form/model/generate-checkout'
import { type CombinedDataType, GenerateCheckout } from '@/entities/form/model/generate-checkout'

interface HandleSubmitCheckoutProps {
  offerId: string
  isCustom?: boolean
  orderBumpIds?: string[]
  purchaseId: string
  affiliateHash?: string
  showOneClickBuyInfo: boolean
  personalDataFormRef?: MutableRefObject<UseFormReturn | undefined>
  addressFormRef?: MutableRefObject<UseFormReturn | undefined>
  paymentFormRef?: MutableRefObject<UseFormReturn | undefined>
  utm: UTMProps
  currentPageId?: string | null
  currentPageUrl?: string | null
  oneClickBuyInfo: GetOfferCheckout2xx['oneClickBuy']
  setResponsePayments: Dispatch<SetStateAction<OfferCheckout2xxAnyOf | undefined>>
  setResponseErrorPayments: Dispatch<SetStateAction<ErrorGenerateCheckout | undefined>>
  setIsLoading: (value: SetStateAction<boolean>) => void
  executeRecaptcha?: (action?: string) => Promise<string>
  fingerprintGetData: (getDataOptions?: GetDataOptions<false>) => Promise<VisitorData>
}

export const handleSubmitCheckout = async ({
  offerId,
  isCustom = false,
  orderBumpIds,
  purchaseId,
  showOneClickBuyInfo,
  affiliateHash,
  addressFormRef,
  paymentFormRef,
  personalDataFormRef,
  utm,
  currentPageId,
  currentPageUrl,
  oneClickBuyInfo,
  setResponsePayments,
  setResponseErrorPayments,
  setIsLoading,
  executeRecaptcha,
  fingerprintGetData,
}: HandleSubmitCheckoutProps) => {
  const formRefs = [paymentFormRef, personalDataFormRef, addressFormRef].filter(
    (item) => item?.current,
  )

  const allFormsValid = await Promise.all(
    formRefs.map(async (ref) => {
      await ref?.current?.trigger()
      return ref?.current?.formState.isValid ?? false
    }),
  )

  if (!allFormsValid.every(Boolean)) {
    for (const ref of formRefs) {
      const form = ref?.current
      if (form && !form.formState?.isValid && form.formState?.errors) {
        const errorKeys = Object.keys(form.formState.errors)
        if (errorKeys.length > 0) {
          const firstErrorField = errorKeys[0]
          const errorElement = document.querySelector(`[name="${firstErrorField}"]`) as HTMLElement
          errorElement?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          })
          errorElement?.focus()
          break
        }
      }
    }
  }

  if (allFormsValid.every((isValid) => isValid)) {
    setIsLoading(true)
    const formData = await Promise.all(
      formRefs.map((ref) => {
        return ref?.current?.getValues() ?? {}
      }),
    )

    const combinedData = formData.reduce((acc, data) => ({ ...acc, ...data }), {})

    const recaptcha = executeRecaptcha && (await executeRecaptcha('checkout'))
    const recaptchaHash = executeRecaptcha && (await executeRecaptcha('checkout'))

    const fingerprintResponse = await fingerprintGetData()

    const response = await GenerateCheckout({
      combinedData: combinedData as CombinedDataType,
      offerId,
      oneClickBuyInfoIsEdited: !showOneClickBuyInfo,
      oneClickBuyInfo,
      purchaseId: purchaseId || '',
      orderBumpIds,
      isCustom,
      affiliateHash,
      fingerprint: fingerprintResponse.requestId,
      recaptcha: recaptcha || '',
      recaptchaHash: recaptchaHash || '',
      utm,
      currentPageId,
      currentPageUrl,
    })

    if (response && 'id' in response) {
      setResponsePayments(response)
    } else {
      setResponseErrorPayments(response)
    }
  }
  setIsLoading(false)
}
