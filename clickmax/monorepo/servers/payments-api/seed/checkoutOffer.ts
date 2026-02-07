import { randomUUID } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { AffiliatesKyselyDb, AffiliationSchema } from '@clickmax/models/affiliates'
import { ApiKyselyDb } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { PaymentsKyselyDb } from '@clickmax/models/payments'
import { CoproductionSchema, ProductsKyselyDb } from '@clickmax/models/products'
import type { CheckoutOffer } from '@clickmax/payments-core'
import mockGenerators, { getGatewayProvider } from '@clickmax/payments-core'
import { fakerPT_BR } from '@faker-js/faker'
import autocannon from 'autocannon'
import faker from 'faker-br'
import { Env } from '../src/util/environment'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

await using paymentsDb = new PaymentsKyselyDb(Env)
await using productsDb = new ProductsKyselyDb(Env)
await using apiDb = new ApiKyselyDb(Env)
await using affiliatesDb = new AffiliatesKyselyDb(Env)

const validateOptions = (
  numberOfOrderBumps: number,
  coproducerOptions:
    | { generate: false }
    | {
        generate: true
        number: number
        relatedOffers: Record<number, number[]>
        commission: Record<number, number[]>
      } = { generate: false },
  affiliateOptions:
    | { generate: false }
    | { generate: true; relatedOffers: number[]; commission: number[] } = { generate: false },
) => {
  if (coproducerOptions.generate) {
    const { relatedOffers, number, commission } = coproducerOptions
    if (Object.keys(relatedOffers).length !== number) {
      throw new Error(
        'Coproductions - Number of coproducers must be equal to the number of coproducer related offers',
      )
    }
    if (Object.values(relatedOffers).some((offers) => offers.length > numberOfOrderBumps + 1)) {
      throw new Error(
        'Coproductions - Number of related offers must be less than or equal to the number of offers',
      )
    }
    if (Object.values(relatedOffers).some((offers, i) => offers.length !== commission[i].length)) {
      throw new Error(
        'Coproductions - Number of related offers must be equal to the number of commissions',
      )
    }
    if (Object.values(relatedOffers).some((offers) => offers.length === 0)) {
      throw new Error('Coproductions - Every coproducer must have at least one offer related')
    }
  }

  if (affiliateOptions.generate) {
    const { relatedOffers, commission } = affiliateOptions
    if (relatedOffers.length > numberOfOrderBumps + 1) {
      throw new Error(
        'Affiliations - Number of related offers must be less than or equal to the number of offers',
      )
    }
    if (relatedOffers.length !== commission.length) {
      throw new Error(
        'Affiliations - Number of related offers must be equal to the number of commissions',
      )
    }
    if (!relatedOffers.includes(0)) {
      throw new Error(
        'Affiliations - The first offer must be included in the affiliated related offers',
      )
    }
  }
}

const getIOPay = async (paymentsDb: PaymentsKyselyDb) => {
  let iopay = await paymentsDb
    .selectFrom('Gateways')
    .select('id')
    .where('name', '=', 'iopay')
    .executeTakeFirst()

  if (!iopay) {
    iopay = await paymentsDb
      .insertInto('Gateways')
      .values([
        {
          name: 'iopay',
          logoUrl: 'https://clickmax.localhost/logo',
          rate: 100,
          endpointUrl: 'https://sandbox.api.iopay.com.br/api',
          isActive: true,
        },
      ])
      .returning('id')
      .executeTakeFirst()
  }
  return iopay
}

const generateMocks = async (
  mockBaseGenerator: Awaited<ReturnType<typeof mockGenerators>>['mockBaseGenerator'],
  iopay: Awaited<ReturnType<typeof getIOPay>>,
  numberOfOrderBumps: number,
  isRecurrent: boolean,
  offersPrice: number,
  coproducerOptions:
    | { generate: false }
    | {
        generate: true
        number: number
        relatedOffers: Record<number, number[]>
        commission: Record<number, number[]>
      } = { generate: false },
  affiliateOptions:
    | { generate: false }
    | { generate: true; relatedOffers: number[]; commission: number[] } = { generate: false },
) => {
  const recurrencePaymentMethods = {
    pix: { active: false },
    credit: { active: true },
    boleto: { active: false },
    recurrence: {
      frequency: 'monthly',
      interval: 1,
      duration: 12,
      tolerancePeriod: 1,
      gracePeriod: 14,
    },
  }

  const nonRecurrencePaymentMethods = {
    pix: { active: true },
    credit: { active: true, installments: 12 },
    boleto: { active: true },
    recurrence: null,
  }

  return await mockBaseGenerator({
    gateway: { options: { id: iopay.id } },
    offer: {
      number: numberOfOrderBumps + 1,
      options: {
        isRecurrent,
        // @ts-expect-error
        paymentMethods: isRecurrent ? recurrencePaymentMethods : nonRecurrencePaymentMethods,
        originalPrice: offersPrice,
      },
    },
    buyer: {
      options: {
        firstName: faker.name.firstName(),
        lastName: faker.name.lastName(),
        email: faker.internet.email(),
        address: {
          city: faker.address.city(),
          country: 'BR',
          state: faker.address.stateAbbr(),
          street: faker.address.streetAddress(),
          number: String(Math.floor(Math.random() * 1000) + 1),
          neighborhood: faker.address.county(),
          zipCode: '00000000',
          complement: faker.address.secondaryAddress(),
          referencePoint: faker.address.secondaryAddress(),
        },
        document: faker.br.cpf(),
        telephone: {
          areaCode: '99',
          countryCode: '55',
          number: '999999999',
        },
      },
    },
    coproducer: {
      generate: coproducerOptions.generate,
      number: coproducerOptions.generate ? coproducerOptions.number : 1,
    },
    affiliate: { generate: affiliateOptions.generate },
  })
}

const createCoproductions = async (
  coproducers: Awaited<ReturnType<typeof generateMocks>>['coproducers'],
  coproducerOptions: {
    generate: true
    number: number
    relatedOffers: Record<number, number[]>
    commission: Record<number, number[]>
  },
  offers: Awaited<ReturnType<typeof generateMocks>>['offers'],
  productsDb: ProductsKyselyDb,
) => {
  const coproductionsPayload = coproducers.flatMap((_coproducer, i) => {
    const relatedOffers = coproducerOptions.relatedOffers![i]
    const partialPayload = []
    // @ts-expect-error
    for (const [commissionIndex, relatedOfferIndex] of relatedOffers.entries()) {
      partialPayload.push(
        mockSchema(CoproductionSchema, {
          offerId: offers[relatedOfferIndex]!.id,
          status: 'active',
          ownerId: _coproducer!.id,
          email: _coproducer!.email,
          commission: coproducerOptions.commission[i][commissionIndex],
        }),
      )
    }
    return partialPayload
  })
  await productsDb.insertInto('Coproductions').values(coproductionsPayload).execute()
}

const createAffiliations = async (
  affiliateOptions: { generate: true; relatedOffers: number[]; commission: number[] },
  offers: Awaited<ReturnType<typeof generateMocks>>['offers'],
  affiliate: Awaited<ReturnType<typeof generateMocks>>['affiliates'][0],
  seller: Awaited<ReturnType<typeof generateMocks>>['sellers'][0],
  affiliatesDb: AffiliatesKyselyDb,
) => {
  const affiliationsPayload = affiliateOptions.relatedOffers.map((index) =>
    mockSchema(AffiliationSchema, {
      hash: `affiliation-${faker.random.alphaNumeric(10)}`,
      status: 'active',
      offerId: offers[index]!.id,
      isSuspended: false,
      commission: affiliateOptions.commission[index],
      email: affiliate!.email,
      ownerId: seller!.id,
      affiliateId: affiliate!.id,
      deletedAt: null,
    }),
  )
  await affiliatesDb.insertInto('Affiliations').values(affiliationsPayload).execute()
  return affiliationsPayload[0].hash
}

const createCheckoutOfferBody = async (
  paymentType: string,
  gateway: Awaited<ReturnType<typeof generateMocks>>['gateway'],
  buyer: Awaited<ReturnType<typeof generateMocks>>['buyers'][0],
  offers: Awaited<ReturnType<typeof generateMocks>>['offers'],
  affiliateHash: string | undefined,
) => {
  let checkoutOfferBody: CheckoutOffer | null = null
  type TokenizeBody = {
    customer: {
      first_name: string
      last_name: string
      email: string
      document: string
      reference_id: string
    }
    holder_name: string
    expiration_month: number
    expiration_year: number
    card_number: string
    security_code: number
    holder_document: string
    subscription_use: boolean
  }
  let tokenizeBody: TokenizeBody | null = null
  let _response: {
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
  } | null = null

  if (paymentType === 'credit') {
    const provider = await getGatewayProvider(gateway)

    const cardNumber = fakerPT_BR.finance.creditCardNumber()
    const firstDigits = cardNumber.slice(0, 4)

    const [firstName, lastName] = buyer.name.split(/(?<=^\S+)\s/)
    tokenizeBody = {
      customer: {
        first_name: firstName,
        last_name: lastName,
        email: buyer.email,
        document: buyer.document,
        reference_id: '000001',
      },
      holder_name: buyer.name,
      expiration_month: 1,
      expiration_year: 2027,
      card_number: cardNumber,
      security_code: Number(fakerPT_BR.finance.creditCardCVV()),
      holder_document: buyer.document,
      subscription_use: true,
    }
    const response = await fetch(
      'https://iopay-proxy.clickmax.localhost/api/v1/card/tokenize/token',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          authorization: `Bearer ${await provider.getCardTokenizationAuth()}`,
        },
        body: JSON.stringify(tokenizeBody),
      },
    )

    _response = await response.json()
    const {
      card: {
        tokens: { id_customer: customerId, id_card: cardId },
        holder_name: holderName,
        brand,
        last_four_digits: lastDigits,
        expiry_month: expirationMonth,
        expiry_year: expirationYear,
      },
    } = _response

    await paymentsDb
      .updateTable('GatewayBuyers')
      .set({ externalId: customerId })
      .where('buyerId', '=', buyer.id)
      .execute()

    const _token = await provider.getCardTokenizationAuth()

    checkoutOfferBody = {
      offer: offers[0].hash,
      recaptcha: '',
      buyer: {
        name: buyer.name,
        email: buyer.email,
        document: buyer.document,
        telephone: buyer.telephone,
        address: buyer.address,
      },
      orderBumpIds: offers.map((o) => o.id).slice(1),
      affiliateHash,
      utmSource: 'utmSource',
      utmMedium: undefined,
      utmCampaign: undefined,
      utmTerm: undefined,
      utmContent: undefined,
      pageId: undefined,
      type: paymentType,
      installments: offers[0].isRecurrent ? 12 : 1,
      cards: {
        iopay: {
          cardId,
          customerId,
          holderName,
          brand,
          firstDigits,
          lastDigits,
          expirationMonth: String(expirationMonth),
          expirationYear: String(expirationYear),
        },
      },
      linkCheckout: 'https://checkout.clickmax.localhost',
      fingerprint: 'mock-fingerprint',
    }
  }

  if (paymentType === 'pix' || paymentType === 'boleto') {
    await paymentsDb.deleteFrom('GatewayBuyers').where('buyerId', '=', buyer.id).execute()
    checkoutOfferBody = {
      offer: offers[0].hash,
      recaptcha: '',
      buyer: {
        name: buyer.name,
        email: buyer.email,
        document: buyer.document,
        telephone: buyer.telephone,
        address: buyer.address,
      },
      orderBumpIds: offers.map((o) => o.id).slice(1),
      affiliateHash,
      utmSource: 'utmSource',
      utmMedium: undefined,
      utmCampaign: undefined,
      utmTerm: undefined,
      utmContent: undefined,
      pageId: undefined,
      type: paymentType,
      linkCheckout: 'https://checkout.clickmax.localhost',
      fingerprint: 'mock-fingerprint',
    }
  }

  return { checkoutOfferBody, tokenizeBody, _response }
}

const saveDataToFile = async (filePath: string, data: unknown) => {
  await writeFile(filePath, JSON.stringify(data, null, 2))
}

const main = async ({
  paymentType = 'boleto',
  isRecurrent = false,
  numberOfOrderBumps = 0,
  coproducerOptions = { generate: false },
  affiliateOptions = { generate: false },
  offersPrice = Math.floor(Math.random() * 1000000),
  autocannonOptions = {
    connections: 1,
    amount: 1,
    timeout: 10000,
    environment: 'development',
  },
}: {
  paymentType: 'credit' | 'pix' | 'boleto'
  isRecurrent: boolean
  numberOfOrderBumps: number
  coproducerOptions:
    | { generate: false }
    | {
        generate: true
        number: number
        relatedOffers: Record<number, number[]>
        commission: Record<number, number[]>
      }
  affiliateOptions:
    | { generate: false }
    | { generate: true; relatedOffers: number[]; commission: number[] }
  offersPrice: number
  autocannonOptions: {
    connections: number
    amount: number
    timeout: number
    environment: 'development' | 'staging' | 'production'
  }
}) => {
  const { amount, connections, timeout, environment } = autocannonOptions
  validateOptions(numberOfOrderBumps, coproducerOptions, affiliateOptions)

  const iopay = await getIOPay(paymentsDb)

  const { mockBaseGenerator } = await mockGenerators(apiDb, productsDb, paymentsDb)

  const mocks = await generateMocks(
    mockBaseGenerator,
    iopay,
    numberOfOrderBumps,
    isRecurrent,
    offersPrice,
    coproducerOptions,
    affiliateOptions,
  )

  const {
    gateway,
    offers,
    sellers: [seller],
    buyers: [buyer],
    coproducers,
    affiliates: [affiliate],
  } = mocks

  if (coproducerOptions.generate) {
    await createCoproductions(coproducers, coproducerOptions, offers, productsDb)
  }

  let affiliateHash: string | undefined = undefined
  if (affiliateOptions.generate) {
    affiliateHash = await createAffiliations(
      affiliateOptions,
      offers,
      affiliate,
      seller,
      affiliatesDb,
    )
  }

  const { checkoutOfferBody, tokenizeBody, _response } = await createCheckoutOfferBody(
    paymentType,
    gateway,
    buyer,
    offers,
    affiliateHash,
  )

  const filePath = join(__dirname, 'checkoutOfferBody.json')
  await saveDataToFile(filePath, {
    body: { checkoutOffer: checkoutOfferBody, tokenize: tokenizeBody },
    mocks,
    response: { tokenize: _response },
  })

  if (environment === 'staging') {
    checkoutOfferBody.offer = 's-rUA_Hjte'
  }

  let url = ''
  switch (environment) {
    case 'development':
      url = 'https://api-payments.clickmax.localhost/checkout/offer'
      break
    case 'staging':
      url = 'https://payments-api.clickmax.dev/checkout/offer'
      break
    case 'production':
      url = 'https://payments-api.clickmax.io/checkout/offer'
      break
  }

  const instance = autocannon(
    {
      title: 'Checkout Offer - Tests Autocannon',
      url,
      connections,
      amount,
      timeout,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        [Env.CLICKMAX_INTERNAL_HEADER]: Env.CLICKMAX_INTERNAL_SECRET,
      },
      body: JSON.stringify(checkoutOfferBody),
      setupClient: (client) => {
        let bodyBuffer = ''

        client.on('body', (body) => {
          bodyBuffer += Buffer.from(body).toString()

          try {
            if (bodyBuffer.trim().endsWith('}')) {
              const _json = JSON.parse(bodyBuffer)
              bodyBuffer = ''
            }
          } catch (error) {
            console.error('JSON parsing error:', error.message)
            console.error('Received body:', bodyBuffer)
          }
        })
      },
      requests: [
        {
          setupRequest: (req) => {
            req.headers['idempotency-key'] = randomUUID()
            checkoutOfferBody.buyer.email = `test${Math.floor(
              100000 + Math.random() * 900000,
            )}@clickmax.io`
            req.body = JSON.stringify(checkoutOfferBody)
            return req
          },
        },
      ],
    },
    console.error,
  )

  instance.on('error', console.error)
  instance.on('reqError', console.error)
  autocannon.track(instance)
}

// @ts-expect-error
await main({
  paymentType: 'credit',
  isRecurrent: false,
  numberOfOrderBumps: 0,
  coproducerOptions: {
    generate: true,
    number: 1,
    relatedOffers: { 0: [0] },
    commission: { 0: [20] },
  },
  affiliateOptions: { generate: true, relatedOffers: [0], commission: [20] },
  offersPrice: 1_000_00,
  autocannonOptions: {
    connections: 1, // in 'development' environment, the maximum is equal to the number of CPUs available
    amount: 1,
    timeout: 10_000,
    environment: 'development',
  },
}).catch(console.error)
