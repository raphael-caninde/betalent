import type { GenerateCardHash2xxItem } from '@clickmax/payments-sdk'

export interface CreditCardData {
  name: string
  documentNumber: string
  email: string
  cardName: string
  cardNumber: string
  cvv: string
}

export type TokenizeCardParams = {
  gateway: GenerateCardHash2xxItem['gateway']
  token: GenerateCardHash2xxItem['token']
  endpointUrl: GenerateCardHash2xxItem['endpointUrl']
  combinedData: CreditCardData
  firstDigits: string
  expirationMonth: number
  expirationYear: number
}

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

export const gatewayRepository = {
  tokenizeCard: async (tokenizeCardParams: TokenizeCardParams) => {
    const {
      gateway,
      token,
      endpointUrl,
      combinedData,
      firstDigits,
      expirationMonth,
      expirationYear,
    } = tokenizeCardParams

    const TOKENIZE_CARD_URL = `${endpointUrl}/v1/card/tokenize/token`

    const paramsToPost: GatewaysCardsPayloadRV = {
      customer: {
        first_name: combinedData.name.split(' ')[0]!,
        last_name: combinedData.name.split(' ')[1]!,
        email: combinedData.email,
        document: combinedData.documentNumber.replace(/\D/g, ''),
        reference_id: combinedData.email,
      },
      holder_name: combinedData.cardName,
      expiration_month: expirationMonth,
      expiration_year: expirationYear,
      card_number: combinedData.cardNumber.replace(/\s/g, ''),
      security_code: combinedData.cvv,
      holder_document: combinedData.documentNumber.replace(/\D/g, ''),
      subscription_use: true,
    }

    const response = await fetch(TOKENIZE_CARD_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(paramsToPost),
    }).catch((error) => {
      throw new AggregateError([new Error('Invalid card'), error])
    })

    if (!response.ok) {
      throw new Error('Invalid card')
    }

    const data: GatewaysCardsResponseRV = await response.json()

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
  },
}
