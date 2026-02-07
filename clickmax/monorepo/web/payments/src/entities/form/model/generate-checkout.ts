import type {
  GenerateCardHash2xxItem,
  GetOfferCheckout2xx,
  OfferCheckoutBody,
  OfferCheckoutBodyAllOfSixAnyOfCards,
} from '@clickmax/payments-sdk'
import axios, { AxiosError } from 'axios'
import { parsePhoneNumber } from 'libphonenumber-js'
import { paymentsRepository } from '@/shared/api/payments-repository'
import type { UTMProps } from '../lib/utm-types'
import type { PaymentForms } from '../ui/default/payment-form'
import { jobResponse } from './job-response'
import { redirectPage } from './redirect-page'
import { trackPurchaseEvent } from './track-event'

interface BaseData {
  name: string
  email: string
  documentNumber: string
  phoneNumber: string
  cep?: string
  state: string
  city: string
  neighborhood?: string
  street?: string
  number?: string
  complement?: string
  paymentType: PaymentForms
}

interface CreditCardData extends BaseData {
  paymentType: 'credit'
  cardName: string
  cardNumber: string
  validity: string
  cvv: string
  installment: string
  lastNumber?: string
}

interface OtherData extends BaseData {
  paymentType: 'pix' | 'boleto'
}

export type CombinedDataType = CreditCardData | OtherData

type GatewaysCardsPayload = {
  holder_name: string
  expiration_month: number
  expiration_year: number
  card_number: string
  security_code: string
}

type GatewaysCardsPayloadRV = {
  customer: {
    first_name: string
    last_name: string
    email: string
    document: string
    reference_id: string
  }
  holder_document: string
  subscription_use: boolean
} & GatewaysCardsPayload

type GatewaysCardsResponseRV = {
  card: {
    id: string
    brand: string
    bin: string
    last_four_digits: string
    type: string
    issuer: {
      code: string
      name: string
    }
    expiry_month: number
    expiry_year: number
    holder_name: string
    holder_document: string
    fingerprint: string
    active: boolean
    tokens: {
      id_customer: string
      id_card: string
    }
    zero_dollar_validation: {
      credit: {
        status: string
        message: string
        acquirer: string
        brand_details: {
          name: string
          returnCode: string
          returnMessage: string
          brandTid: string
        }
      }
    }
  }
}

type GenerateCheckoutProps = {
  combinedData: CombinedDataType
  offerId: string
  oneClickBuyInfoIsEdited: boolean
  orderBumpIds?: string[]
  isCustom?: boolean
  purchaseId: string
  affiliateHash?: string
  recaptcha: string
  recaptchaHash: string
  fingerprint: string
  utm?: UTMProps
  currentPageId?: string | null
  currentPageUrl?: string | null
  oneClickBuyInfo: GetOfferCheckout2xx['oneClickBuy']
}

export type ErrorGenerateCheckout = {
  statusCode?: number
  code?: string
  error: string
  message: string
}

type TokenizeCardParams = {
  gateway: GenerateCardHash2xxItem['gateway']
  token: GenerateCardHash2xxItem['token']
  endpointUrl: GenerateCardHash2xxItem['endpointUrl']
  combinedData: CreditCardData
  firstDigits: string
  expirationMonth: number
  expirationYear: number
}

type ProcessCheckoutParamsBase = {
  buyer: OfferCheckoutBody['buyer']
  offer: OfferCheckoutBody['offer']
  orderBumpIds: OfferCheckoutBody['orderBumpIds']
  affiliateHash: OfferCheckoutBody['affiliateHash']
  recaptcha: GenerateCheckoutProps['recaptcha']
  utm: GenerateCheckoutProps['utm']
  fingerprint: GenerateCheckoutProps['fingerprint']
  currentPageId: GenerateCheckoutProps['currentPageId']
  currentPageUrl: GenerateCheckoutProps['currentPageUrl']
  purchaseId: GenerateCheckoutProps['purchaseId']
  isCustom: GenerateCheckoutProps['isCustom']
}

type ProcessCheckoutParamsCredit = ProcessCheckoutParamsBase & {
  type: 'credit'
  cards: OfferCheckoutBodyAllOfSixAnyOfCards
  installments: number
}

type ProcessCheckoutParamsOthers = ProcessCheckoutParamsBase & {
  type: 'pix' | 'boleto'
}

type ProcessCheckoutParams = ProcessCheckoutParamsCredit | ProcessCheckoutParamsOthers

const handlePhoneNumber = (combinedDataPhone: CombinedDataType['phoneNumber']) => {
  const phoneParse = parsePhoneNumber(combinedDataPhone)
  const match = combinedDataPhone?.match(/\((\d+)\)/)
  const countryCode = phoneParse?.countryCallingCode!
  const areaCode = match ? match[1]! : ''
  const phoneNumber = phoneParse?.nationalNumber?.substring(areaCode?.length || 0)

  return {
    areaCode,
    phoneNumber,
    countryCode,
  }
}

const createOfferBuyer = (combinedData: CombinedDataType) => {
  const { areaCode, phoneNumber, countryCode } = handlePhoneNumber(combinedData?.phoneNumber)

  const address = combinedData?.cep
    ? {
        city: combinedData.city,
        country: 'BR',
        neighborhood: combinedData.neighborhood,
        number: combinedData.number,
        state: combinedData.state,
        street: combinedData.street,
        zipCode: combinedData.cep.replace(/-/g, ''),
        complement: combinedData?.complement || '',
      }
    : {
        city: 'Belo Horizonte',
        country: 'BR',
        neighborhood: 'Funcionarios',
        number: '245',
        state: 'MG',
        street: 'Rua Bernardo Guimaraes',
        zipCode: '30140080',
      }

  return {
    address,
    email: combinedData.email,
    name: combinedData.name,
    document: combinedData.documentNumber.replace(/\D/g, ''),
    telephone: {
      areaCode,
      number: phoneNumber,
      countryCode,
    },
  }
}

const handleCreditPayment = async (
  combinedData: CreditCardData,
  recaptchaHash: GenerateCheckoutProps['recaptchaHash'],
  fingerprint: GenerateCheckoutProps['fingerprint'],
) => {
  if (combinedData?.lastNumber) return undefined

  const responseGenerate = await paymentsRepository.generateCardHash({
    recaptcha: recaptchaHash,
    fingerprint,
  })

  if (responseGenerate.length === 0) {
    throw new Error('Nenhum gateway disponível')
  }

  const cardNumber = combinedData.cardNumber.replace(/\s/g, '')
  const firstDigits = cardNumber.substring(0, 4)
  const expirationMonth = Number(combinedData.validity.split('/')[0])
  const expirationYear = 2000 + Number(combinedData.validity.split('/')[1])

  const requestsCards = responseGenerate.map(({ gateway, token, endpointUrl }) =>
    tokenizeCard({
      gateway,
      token,
      endpointUrl,
      combinedData,
      firstDigits,
      expirationMonth,
      expirationYear,
    }),
  )

  const resultsCards = await Promise.all(requestsCards)
  return resultsCards.reduce((acc: OfferCheckoutBodyAllOfSixAnyOfCards, item) => {
    acc[item.gateway] = item.card
    return acc
  }, {})
}

async function generateDeterministicId(seed: string): Promise<string> {
  // 1. Encode the seed string into a Uint8Array
  const encoder = new TextEncoder()
  const data = encoder.encode(seed)

  // 2. Hash the data using SHA-256
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)

  // 3. Truncate the 32-byte hash to 30 bytes
  const truncatedBuffer = hashBuffer.slice(0, 30)

  // 4. Convert the buffer to a base64url string (exactly 40 chars)
  return btoa(String.fromCharCode(...new Uint8Array(truncatedBuffer)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
}

const tokenizeCard = async (tokenizeCardParams: TokenizeCardParams) => {
  const {
    gateway,
    token,
    endpointUrl,
    combinedData,
    firstDigits,
    expirationMonth,
    expirationYear,
  } = tokenizeCardParams

  const headers = { Authorization: `Bearer ${token}` }
  const TOKENIZE_CARD_URL = `${endpointUrl}/v1/card/tokenize/token`

  const splitName = combinedData.name.split(' ')

  const cleanDocument = combinedData.documentNumber.replace(/\D/g, '')
  const referenceId = await generateDeterministicId(`${combinedData.email}${cleanDocument}`)

  const paramsToPost: GatewaysCardsPayloadRV = {
    customer: {
      first_name: splitName[0]!,
      last_name: splitName[1]!,
      email: combinedData.email,
      document: cleanDocument,
      reference_id: referenceId,
    },
    holder_name: combinedData.cardName,
    expiration_month: expirationMonth,
    expiration_year: expirationYear,
    card_number: combinedData.cardNumber.replace(/\s/g, ''),
    security_code: combinedData.cvv,
    holder_document: cleanDocument,
    subscription_use: true,
  }

  const response = await axios
    .post(TOKENIZE_CARD_URL, paramsToPost, {
      headers,
    })
    .catch((error) => {
      throw new AggregateError([new Error('Invalid card'), error as AxiosError])
    })

  if (response.status !== 200) {
    throw new Error('Invalid card')
  }

  const data: GatewaysCardsResponseRV = response.data

  return {
    gateway,
    card: {
      cardId: data.card.tokens?.id_card,
      customerId: data.card.tokens?.id_customer,
      holderName: data.card.holder_name,
      brand: data.card.brand,
      lastDigits: data.card.last_four_digits,
      firstDigits,
      expirationMonth: String(data.card.expiry_month),
      expirationYear: String(data.card.expiry_year),
    },
  }
}

const processCheckout = async (processCheckoutParams: ProcessCheckoutParams) => {
  const {
    type,
    buyer,
    offer,
    orderBumpIds,
    affiliateHash,
    recaptcha,
    utm,
    fingerprint,
    currentPageId,
    currentPageUrl,
    purchaseId,
    isCustom,
  } = processCheckoutParams

  const baseCheckoutBody = {
    buyer,
    offer,
    orderBumpIds,
    affiliateHash,
    recaptcha,
    utmCampaign: utm?.utmCampaign,
    utmContent: utm?.utmContent,
    utmMedium: utm?.utmMedium,
    utmSource: utm?.utmSource,
    utmTerm: utm?.utmTerm,
    fingerprint,
    pageId: currentPageId || undefined,
    linkCheckout: currentPageUrl || '',
  }

  let offerCheckoutBody: OfferCheckoutBody

  if (type === 'credit') {
    offerCheckoutBody = {
      ...baseCheckoutBody,
      type: 'credit' as const,
      cards: processCheckoutParams.cards,
      installments: processCheckoutParams.installments,
    }
  } else {
    offerCheckoutBody = {
      ...baseCheckoutBody,
      type: type as 'pix' | 'boleto',
    }
  }

  const response = await paymentsRepository.offerCheckout(offerCheckoutBody, {
    headers: { 'idempotency-key': purchaseId },
  })

  const finalResponse =
    'jobId' in response
      ? await jobResponse({
          jobId: response?.jobId,
          message: response?.message,
        })
      : response

  if ('id' in finalResponse) {
    trackPurchaseEvent(finalResponse?.totalAmount)
    if (type === 'credit' || finalResponse?.type === 'boleto') {
      redirectPage({
        id: finalResponse.id,
        isCustom,
      })
    }
  }

  return finalResponse
}

const handleError = (error: unknown) => {
  const axiosError = error as AxiosError
  if ('response' in axiosError) {
    const axiosError = error as AxiosError
    const errorData = axiosError.response?.data as ErrorGenerateCheckout
    return errorData
  }

  if (error instanceof Error) {
    const errorDataString = {
      error: 'error',
      message: error?.message,
    }
    return errorDataString
  }

  return undefined
}

export const GenerateCheckout = async ({
  combinedData,
  offerId,
  oneClickBuyInfoIsEdited,
  oneClickBuyInfo,
  isCustom,
  orderBumpIds,
  purchaseId,
  affiliateHash,
  recaptcha,
  recaptchaHash,
  fingerprint,
  utm,
  currentPageId,
  currentPageUrl,
}: GenerateCheckoutProps) => {
  try {
    const offerBuyer = oneClickBuyInfoIsEdited ? createOfferBuyer(combinedData) : undefined

    if (combinedData.paymentType === 'credit') {
      const cards = await handleCreditPayment(combinedData, recaptchaHash, fingerprint)
      return await processCheckout({
        type: 'credit',
        buyer: offerBuyer,
        cards: cards!,
        installments: Number(combinedData.installment),
        offer: offerId,
        orderBumpIds,
        affiliateHash,
        recaptcha,
        utm,
        fingerprint,
        currentPageId,
        currentPageUrl,
        purchaseId,
        isCustom,
      })
    }
    return await processCheckout({
      type: combinedData.paymentType,
      buyer: offerBuyer,
      offer: offerId,
      orderBumpIds,
      affiliateHash,
      recaptcha,
      utm,
      fingerprint,
      currentPageId,
      currentPageUrl,
      purchaseId,
      isCustom,
    })
  } catch (error) {
    const aggregateError = error instanceof AggregateError ? error : null
    const defaultError = aggregateError?.errors.find((e) => e instanceof Error) as Error | undefined

    if (combinedData.paymentType !== 'credit') {
      return handleError(defaultError || error)
    }

    const { areaCode, phoneNumber, countryCode } = combinedData?.phoneNumber
      ? handlePhoneNumber(combinedData.phoneNumber)
      : {
          areaCode: oneClickBuyInfo?.telephone.areaCode,
          phoneNumber: oneClickBuyInfo?.telephone.number,
          countryCode: oneClickBuyInfo?.telephone.countryCode,
        }

    const getErrorMessage = (err: unknown): string =>
      err instanceof AxiosError
        ? (err.response?.data.message ?? err.response?.data ?? 'Unknown Axios error')
        : (err as Error).message

    const formattedErrors = (aggregateError?.errors ?? [error])
      .map(getErrorMessage)
      .reduce((acc, curr, i) => ({ ...acc, [i]: curr }), {})

    const cardNumber = combinedData.cardNumber?.replace(/\s/g, '') || undefined
    const cardLastDigits = cardNumber?.slice(-4) || oneClickBuyInfo?.card?.lastDigits || ''

    await paymentsRepository.createCardRefusedEvent({
      buyerEmail: combinedData.email ?? oneClickBuyInfo?.email ?? '',
      buyerName: combinedData.name ?? oneClickBuyInfo?.name ?? '',
      buyerTelephone: {
        areaCode: areaCode ?? '',
        number: phoneNumber ?? '',
        countryCode: countryCode ?? '',
      },
      offerHash: offerId,
      cardLastDigits,
      recaptcha,
      fingerprint,
      error: formattedErrors,
    })

    return handleError(defaultError || error)
  }
}
