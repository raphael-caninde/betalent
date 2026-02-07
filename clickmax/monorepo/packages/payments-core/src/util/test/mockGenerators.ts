import { randomUUID } from 'node:crypto'
import { type ApiKyselyDb, ProjectsSchema, UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import {
  BuyerSchema,
  GatewayBuyerCardSchema,
  GatewayBuyerSchema,
  GatewayRecurrencesSchema,
  GatewaySchema,
  GatewaySellerBankAccountSchema,
  GatewaySellerSchema,
  type PaymentsKyselyDb,
  RecurrencesSchema,
  SellerSchema,
  SubscriptionsSchema,
  TrackingSchema,
  TransactionSchema,
} from '@clickmax/models/payments'
import {
  OfferSchema,
  type OfferStatusSchema,
  ProductSchema,
  type ProductsKyselyDb,
  ProductsOfferMembershipDataSchema,
  type ProductsOfferPaymentMethodSchema,
} from '@clickmax/models/products'
import { fakerPT_BR } from '@faker-js/faker'
import { type Static, Type } from '@sinclair/typebox'
import { subDays } from 'date-fns'
import { CreateMembershipOfferPayloadSchema } from '../../memberships/models.js'
import { seedIoPayGatewayApiUrl, seedIoPayGatewayId, seedIoPayGatewayName } from './gateways.js'

export default async (
  apiDb: ApiKyselyDb,
  productsDb: ProductsKyselyDb,
  paymentsDb: PaymentsKyselyDb,
) => {
  const userGenerator = async (
    options: {
      firstName?: Static<typeof UsersSchema.properties.firstName>
      lastName?: Static<typeof UsersSchema.properties.lastName>
      email?: Static<typeof UsersSchema.properties.email>
      password?: Static<typeof UsersSchema.properties.password>
    } = {},
  ) => {
    const {
      firstName = mockSchema(UsersSchema.properties.firstName),
      lastName = mockSchema(UsersSchema.properties.lastName),
      email = mockSchema(UsersSchema.properties.email),
      password = '$2b$10$DZBgI3/ixK2bC5r.LBmEFeo8CwYWCes/s/QXwA8LffiHujpeO2shO',
    } = options
    const userPayload = mockSchema(UsersSchema, {
      id: randomUUID(),
      firstName,
      lastName,
      email,
      password,
      active: true,
      phone: null,
      template: false,
      imported: false,
      invited: false,
      admin: false,
      status: 'approved',
      kyc: {
        data: {
          question01: { value: 'answer01' },
          question02: { value: 'answer01' },
          question03: { value: 'answer01' },
          question04: { value: 'answer01' },
          question05: { value: 'answer01' },
        },
        version: '1.0.2',
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await apiDb.insertInto('Users').values(userPayload).execute()
    return userPayload
  }

  const projectGenerator = async (
    ownerId: string,
    createdAt = new Date(Date.now()).toISOString(),
    deletedAt: Date | null = null,
  ) => {
    let projectPayload = mockSchema(ProjectsSchema, {
      ownerId,
      createdAt,
      deletedAt,
      active: true,
      isImported: false,
    })

    let existingProject = await apiDb
      .selectFrom('Projects')
      .selectAll()
      .where('slug', '=', projectPayload.slug)
      .executeTakeFirst()

    while (existingProject) {
      projectPayload = mockSchema(ProjectsSchema, {
        ownerId,
        createdAt,
        deletedAt,
        active: true,
        isImported: false,
      })

      existingProject = await apiDb
        .selectFrom('Projects')
        .selectAll()
        .where('slug', '=', projectPayload.slug)
        .executeTakeFirst()
    }

    await apiDb.insertInto('Projects').values(projectPayload).execute()
    return projectPayload
  }

  const productGenerator = async (
    ownerId: string,
    projectId: string,
    name = mockSchema(ProductSchema.properties.name),
  ) => {
    const productPayload = mockSchema(ProductSchema, {
      name,
      ownerId,
      projectId,
    })
    await productsDb.insertInto('Products').values(productPayload).execute()
    return productPayload
  }

  const ExtendedProductsOfferMembershipDataSchema = Type.Object({
    ...CreateMembershipOfferPayloadSchema.properties,
    productId: Type.Optional(Type.String()),
    adminAccess: ProductsOfferMembershipDataSchema.properties.adminAccess,
  })

  const offerGenerator = async (
    ownerId: string,
    productId: string,
    options: {
      deletedAt?: Date | null
      originalPrice?: number
      newPrice?: number | null
      paymentMethods?: Static<typeof ProductsOfferPaymentMethodSchema>
      isRecurrent?: boolean
      status?: Static<typeof OfferStatusSchema>
      membershipData?: Static<typeof ExtendedProductsOfferMembershipDataSchema>
      additionalInfo?: Static<typeof OfferSchema.properties.additionalInfo>
      limitToRefund?: Static<typeof OfferSchema.properties.limitToRefund>
    } = {},
  ) => {
    const {
      deletedAt = null,
      originalPrice = Math.floor(Math.random() * 1000000),
      newPrice = null,
      paymentMethods = mockSchema(OfferSchema.properties.paymentMethods),
      isRecurrent = false,
      status = 'approved',
      membershipData = mockSchema(ExtendedProductsOfferMembershipDataSchema, { productId }),
      additionalInfo = mockSchema(OfferSchema.properties.additionalInfo),
      limitToRefund = mockSchema(OfferSchema.properties.limitToRefund),
    } = options

    const offerPayload = mockSchema(OfferSchema, {
      ownerId,
      productId,
      deletedAt,
      originalPrice,
      newPrice,
      paymentMethods,
      isRecurrent,
      status,
      membershipData: { ...membershipData, productId },
      additionalInfo,
      limitToRefund,
      hash: mockSchema(OfferSchema.properties.hash).replaceAll(' ', '-'),
      offerSupportEmailId: null,
    })
    let hashExists = true
    while (hashExists) {
      const existingOffer = await productsDb
        .selectFrom('Offers')
        .selectAll()
        .where('hash', '=', offerPayload.hash)
        .where('deletedAt', '=', null)
        .executeTakeFirst()
      hashExists = !!existingOffer
      if (hashExists) {
        offerPayload.hash = mockSchema(OfferSchema.properties.hash)
      }
    }
    await productsDb.insertInto('Offers').values(offerPayload).execute()
    return offerPayload
  }

  const sellerGenerator = async (
    {
      id,
      firstName,
      lastName,
      email,
      createdAt,
      updatedAt,
    }: Awaited<ReturnType<typeof userGenerator>>,
    options: {
      mcc?: Static<typeof SellerSchema.properties.mcc>
      accountType?: Static<typeof SellerSchema.properties.accountType>
      telephone?: Static<typeof SellerSchema.properties.telephone>
      address?: Static<typeof SellerSchema.properties.address>
      document?: Static<typeof SellerSchema.properties.document>
      birthdate?: Static<typeof SellerSchema.properties.birthdate>
      business?: Static<typeof SellerSchema.properties.business>
      statementDescriptor?: Static<typeof SellerSchema.properties.statementDescriptor>
      bankAccount?: Static<typeof SellerSchema.properties.bankAccount>
      revenue?: Static<typeof SellerSchema.properties.revenue>
    } = {},
  ) => {
    const {
      mcc = mockSchema(SellerSchema.properties.mcc),
      accountType = 'individual',
      telephone = { number: '999999999', areaCode: '99', countryCode: '55' },
      address = mockSchema(SellerSchema.properties.address),
      document = mockSchema(SellerSchema.properties.document),
      birthdate = mockSchema(SellerSchema.properties.birthdate),
      business = null,
      statementDescriptor = mockSchema(SellerSchema.properties.statementDescriptor),
      bankAccount = mockSchema(SellerSchema.properties.bankAccount),
      revenue = mockSchema(SellerSchema.properties.revenue),
    } = options
    const sellerPayload = mockSchema(SellerSchema, {
      id,
      firstName,
      lastName,
      email,
      createdAt,
      updatedAt,
      deletedAt: null,
      mcc,
      accountType,
      telephone,
      address,
      document,
      birthdate,
      statementDescriptor,
      bankAccount,
      revenue,
      business,
    })
    await paymentsDb.insertInto('Sellers').values(sellerPayload).execute()
    return sellerPayload
  }

  const buyerGenerator = async (
    {
      id,
      firstName,
      lastName,
      email,
      createdAt,
      updatedAt,
    }: Awaited<ReturnType<typeof userGenerator>>,
    options: {
      document?: Static<typeof BuyerSchema.properties.document>
      telephone?: Static<typeof BuyerSchema.properties.telephone>
      address?: Static<typeof BuyerSchema.properties.address>
      config?: Static<typeof BuyerSchema.properties.config>
      visitors?: Static<typeof BuyerSchema.properties.visitors>
    } = {},
  ) => {
    const {
      document = mockSchema(BuyerSchema.properties.document),
      telephone = { number: '999999999', areaCode: '99', countryCode: '55' },
      address = mockSchema(BuyerSchema.properties.address),
      config = {},
      visitors = {},
    } = options

    const buyerPayload = mockSchema(BuyerSchema, {
      id,
      name: `${firstName} ${lastName}`,
      email,
      createdAt,
      updatedAt,
      document,
      telephone,
      address,
      config,
      visitors,
    })

    while (buyerPayload.name.split(' ').length <= 1) {
      buyerPayload.name = mockSchema(BuyerSchema.properties.name)
    }
    await paymentsDb.insertInto('Buyers').values(buyerPayload).execute()
    return buyerPayload
  }

  const gatewayGenerator = async (
    id: string = randomUUID(),
    name: string = mockSchema(GatewaySchema.properties.name),
    endpointUrl: string = mockSchema(GatewaySchema.properties.endpointUrl),
    logoUrl = 'https://clickmax.localhost/logo',
    rate = 100,
  ) => {
    const gatewayPayload = mockSchema(GatewaySchema, {
      id,
      name,
      externalId: randomUUID(),
      endpointUrl,
      logoUrl,
      rate,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    try {
      await paymentsDb.insertInto('Gateways').values(gatewayPayload).execute()
    } catch (_error) {}
    return gatewayPayload
  }

  const recurrenceGenerator = async (offerId: string, sellerId: string, gracePeriod = 0) => {
    const recurrencePayload = mockSchema(RecurrencesSchema, {
      deletedAt: null,
      offerId,
      sellerId,
      gracePeriod,
    })
    await paymentsDb.insertInto('Recurrences').values(recurrencePayload).execute()
    return recurrencePayload
  }

  const gatewayRecurrenceGenerator = async (
    recurrenceId: string,
    gatewayId: string,
    status = 'active',
  ) => {
    const gatewayRecurrencePayload = mockSchema(GatewayRecurrencesSchema, {
      recurrenceId,
      gatewayId,
      status,
    })
    await paymentsDb.insertInto('GatewayRecurrences').values(gatewayRecurrencePayload).execute()
    return gatewayRecurrencePayload
  }

  const gatewayBuyerGenerator = async (gatewayId: string, buyerId: string) => {
    const gatewayBuyerPayload = mockSchema(GatewayBuyerSchema, {
      gatewayId,
      buyerId,
    })
    await paymentsDb.insertInto('GatewayBuyers').values(gatewayBuyerPayload).execute()
    return gatewayBuyerPayload
  }

  const gatewayBuyerCardGenerator = async (
    gatewayBuyerId: string,
    isDefault = false,
    externalId: string = randomUUID(),
  ) => {
    const gatewayBuyerCardPayload = mockSchema(GatewayBuyerCardSchema, {
      gatewayBuyerId,
      isDefault,
      externalId,
    })
    await paymentsDb.insertInto('GatewayBuyerCards').values(gatewayBuyerCardPayload).execute()
    return gatewayBuyerCardPayload
  }

  const gatewaySellerGenerator = async (
    gatewayId: string,
    sellerId: string,
    isActive = true,
    deletedAt: Date | null = null,
  ) => {
    const gatewaySellerPayload = mockSchema(GatewaySellerSchema, {
      gatewayId,
      sellerId,
      isActive,
      externalId: randomUUID(),
      deletedAt,
    })
    await paymentsDb.insertInto('GatewaySellers').values(gatewaySellerPayload).execute()
    return gatewaySellerPayload
  }

  const gatewaySellerBankAccountGenerator = async (gatewayId: string, sellerId: string) => {
    const gatewaySellerBankAccountPayload = mockSchema(GatewaySellerBankAccountSchema, {
      gatewayId,
      sellerId,
    })
    await paymentsDb
      .insertInto('GatewaySellerBankAccounts')
      .values(gatewaySellerBankAccountPayload)
      .execute()
    return gatewaySellerBankAccountPayload
  }

  const trackingGenerator = async (
    affiliationHash: string = mockSchema(TrackingSchema.properties.affiliationHash),
  ) => {
    const trackingPayload = mockSchema(TrackingSchema, { affiliationHash })
    await paymentsDb.insertInto('Trackings').values(trackingPayload).execute()
    return trackingPayload
  }

  const subscriptionGenerator = async (
    gatewayRecurrenceId: string,
    gatewayBuyerId: string,
    gatewayBuyerCardId?: string,
    options: {
      gracePeriod?: number
      status?: string
      trackingId?: string | null
      reason?: string | null
      externalId?: string | null
    } = {},
  ) => {
    const {
      gracePeriod = 0,
      status = 'active',
      trackingId = null,
      reason = null,
      externalId = randomUUID(),
    } = options
    const _gatewayBuyerCardId =
      gatewayBuyerCardId ??
      (
        await paymentsDb
          .selectFrom('GatewayBuyerCards')
          .selectAll()
          .where('GatewayBuyerCards.gatewayBuyerId', '=', gatewayBuyerId)
          .where('GatewayBuyerCards.isDefault', '=', true)
          .executeTakeFirst()
      )?.id ??
      (await gatewayBuyerCardGenerator(gatewayBuyerId, true)).id
    const subscriptionPayload = mockSchema(SubscriptionsSchema, {
      gatewayRecurrenceId,
      gatewayBuyerId,
      gatewayBuyerCardId: _gatewayBuyerCardId,
      createdAt: subDays(new Date(), gracePeriod),
      status,
      trackingId,
      reason,
      externalId,
    })

    await paymentsDb.insertInto('Subscriptions').values(subscriptionPayload).execute()
    return subscriptionPayload
  }

  const transactionGenerator = async (
    offerId: string,
    gatewaySellerId: string,
    gatewayBuyerId: string,
    gatewayBuyerCardId?: string,
    subscriptionId?: string | null,
    options: {
      status?: 'pending' | 'paid' | 'canceled' | 'refunded' | 'failed' | 'chargedBack' | 'dispute'
      amount?: number
      type?: 'credit' | 'pix' | 'boleto'
      installments?: number
      details?: Static<typeof TransactionSchema.properties.details>
      orderBumpIds?: string[]
      daysFromCreation?: number
      externalId?: string
      createdAt?: Date
    } = {},
  ) => {
    const {
      status = 'paid',
      amount = Math.floor(Math.random() * 10000),
      type = 'credit',
      installments = 1,
      details = { installments: 1 },
      orderBumpIds = [],
      daysFromCreation = 0,
      externalId = randomUUID(),
      createdAt,
    } = options

    let _gatewayBuyerCardId = gatewayBuyerCardId ?? null

    if (type === 'credit' && !gatewayBuyerCardId) {
      const defaultCard = await paymentsDb
        .selectFrom('GatewayBuyerCards')
        .selectAll()
        .where('GatewayBuyerCards.gatewayBuyerId', '=', gatewayBuyerId)
        .where('GatewayBuyerCards.isDefault', '=', true)
        .executeTakeFirst()

      _gatewayBuyerCardId =
        defaultCard?.id ?? (await gatewayBuyerCardGenerator(gatewayBuyerId, true)).id
    }

    const transactionPayload = mockSchema(TransactionSchema, {
      offerId,
      gatewaySellerId,
      gatewayBuyerId,
      gatewayBuyerCardId: _gatewayBuyerCardId,
      status,
      amount,
      type,
      installments,
      details,
      orderBumpIds,
      subscriptionId,
      trackingId: null,
      externalId,
      createdAt: createdAt ?? subDays(new Date(), daysFromCreation),
    })

    await paymentsDb.insertInto('Transactions').values(transactionPayload).execute()
    return transactionPayload
  }

  async function fetchOrGenerateGateway(gatewayId?: string) {
    if (gatewayId) {
      const gatewayPayload = await paymentsDb
        .selectFrom('Gateways')
        .selectAll()
        .where('id', '=', gatewayId)
        .executeTakeFirst()

      if (gatewayPayload) {
        return gatewayPayload
      }

      if (seedIoPayGatewayId) {
        const iopay = await gatewayGenerator(
          seedIoPayGatewayId,
          seedIoPayGatewayName,
          seedIoPayGatewayApiUrl,
        )
        return iopay
      }
    }
    return await gatewayGenerator()
  }

  type SellerOptions = {
    firstName?: Static<typeof UsersSchema.properties.firstName>
    lastName?: Static<typeof UsersSchema.properties.lastName>
    email?: Static<typeof UsersSchema.properties.email>
    password?: Static<typeof UsersSchema.properties.password>
    mcc?: Static<typeof SellerSchema.properties.mcc>
    accountType?: Static<typeof SellerSchema.properties.accountType>
    telephone?: Static<typeof SellerSchema.properties.telephone>
    address?: Static<typeof SellerSchema.properties.address>
    document?: Static<typeof SellerSchema.properties.document>
    birthdate?: Static<typeof SellerSchema.properties.birthdate>
    business?: Static<typeof SellerSchema.properties.business>
    statementDescriptor?: Static<typeof SellerSchema.properties.statementDescriptor>
    bankAccount?: Static<typeof SellerSchema.properties.bankAccount>
    revenue?: Static<typeof SellerSchema.properties.revenue>
  }

  const cardPayloadGenerator = async (buyerId: string) => {
    const brands = ['Visa', 'MasterCard', 'American Express', 'Elo', 'Hipercard']
    const brand = brands[Math.floor(Math.random() * brands.length)] as string
    const cardNumber = fakerPT_BR.finance.creditCardNumber()
    const lastDigits = cardNumber.slice(-4)
    const firstDigits = cardNumber.slice(0, 4)
    const { name: holderName } = await paymentsDb
      .selectFrom('Buyers')
      .select(['name'])
      .where('id', '=', buyerId)
      .executeTakeFirstOrThrow()
    return {
      brand,
      holderName: holderName.toUpperCase(),
      expirationMonth: '1',
      expirationYear: '2027',
      cardId: randomUUID().replace(/-/g, ''),
      customerId: randomUUID().replace(/-/g, ''),
      lastDigits,
      firstDigits,
    }
  }

  const mockBaseGenerator = async ({
    // Project, product, offer, seller, buyer and gateway data will be automatically generated if not provided
    gateway,
    seller,
    offer,
    buyer,

    // **** Optional data ****
    coproducer = { generate: false },
    affiliate = { generate: false },
    gatewaySellerBankAccount = { generate: false },
    gatewayBuyerCard = { generate: false },
    recurrence = { generate: false },

    // Subscription and transaction are always generated for the first offer, using the first seller and the first buyer
    subscription = { generate: false },
    transaction = { generate: false },
  }: {
    gateway?: { options?: { id?: string } }
    seller?: {
      number?: number
      options?: SellerOptions
    }
    offer?: {
      number?: number
      options?: {
        deletedAt?: Date | null
        originalPrice?: number
        newPrice?: number | null
        isRecurrent?: boolean
        status?: Static<typeof OfferStatusSchema>
        paymentMethods?: Static<typeof ProductsOfferPaymentMethodSchema>
        membershipData?: Static<typeof ExtendedProductsOfferMembershipDataSchema>
        additionalInfo?: Static<typeof OfferSchema.properties.additionalInfo>
        limitToRefund?: Static<typeof OfferSchema.properties.limitToRefund>
      }
    }
    buyer?: {
      number?: number
      options?: {
        firstName?: Static<typeof UsersSchema.properties.firstName>
        lastName?: Static<typeof UsersSchema.properties.lastName>
        email?: Static<typeof UsersSchema.properties.email>
        password?: Static<typeof UsersSchema.properties.password>
        document?: Static<typeof BuyerSchema.properties.document>
        telephone?: Static<typeof BuyerSchema.properties.telephone>
        address?: Static<typeof BuyerSchema.properties.address>
        config?: Static<typeof BuyerSchema.properties.config>
        visitors?: Static<typeof BuyerSchema.properties.visitors>
      }
    }
    coproducer?: { generate: boolean; number?: number; options?: SellerOptions }
    affiliate?: { generate: boolean; number?: number; options?: SellerOptions }
    gatewaySellerBankAccount?: { generate: boolean; number?: number }
    gatewayBuyerCard?: { generate: boolean; number?: number }
    recurrence?: { generate: boolean; number?: number; options?: { gracePeriod?: number } }
    subscription?: {
      generate: boolean
      number?: number
      options?: {
        gracePeriod?: number
        status?: string
        trackingId?: string | null
        reason?: string | null
        externalId?: string | null
      }
    }
    transaction?: {
      generate: boolean
      number?: number
      options?: {
        status?: 'pending' | 'paid' | 'canceled' | 'refunded' | 'failed' | 'chargedBack' | 'dispute'
        amount?: number
        type?: 'credit' | 'pix' | 'boleto'
        installments?: number
        details?: Static<typeof TransactionSchema.properties.details>
        orderBumpIds?: string[]
        daysFromCreation?: number
        relatedSubscription?: boolean
        externalId?: string
        createdAt?: Date
      }
    }
  } = {}) => {
    // GatewayId is optional, if not provided, it will be generated
    const gatewayPayload = await fetchOrGenerateGateway(gateway?.options?.id)

    // Generate user data for seller, buyer, coproducer and affiliate
    const userSellersPayload = await Promise.all(
      Array.from({ length: seller?.number || 1 }, () => userGenerator(seller?.options)),
    )
    const userBuyersPayload = await Promise.all(
      Array.from({ length: buyer?.number || 1 }, () => userGenerator(buyer?.options)),
    )
    const userCoproducersPayload = coproducer.generate
      ? await Promise.all(Array.from({ length: coproducer.number || 1 }, () => userGenerator()))
      : []
    const userAffiliatesPayload = affiliate.generate
      ? await Promise.all(Array.from({ length: affiliate.number || 1 }, () => userGenerator()))
      : []

    // Generate seller, buyer, coproducer and affiliate data
    const sellersPayload = await Promise.all(
      userSellersPayload.map((_seller) => sellerGenerator(_seller, seller?.options)),
    )
    const buyersPayload = await Promise.all(
      userBuyersPayload.map((_buyer) => buyerGenerator(_buyer, buyer?.options)),
    )
    const coproducerSellersPayload = userCoproducersPayload.length
      ? await Promise.all(
          userCoproducersPayload.map((_coproducer) =>
            sellerGenerator(_coproducer, coproducer?.options),
          ),
        )
      : []
    const affiliateSellersPayload = userAffiliatesPayload.length
      ? await Promise.all(
          userAffiliatesPayload.map((_affiliate) =>
            sellerGenerator(_affiliate, affiliate?.options),
          ),
        )
      : []

    // Generate gateway data for seller, buyer, coproducer, affiliate
    const gatewaySellersPayload = await Promise.all(
      sellersPayload.map((_seller) => gatewaySellerGenerator(gatewayPayload!.id, _seller.id)),
    )
    const gatewayBuyersPayload = await Promise.all(
      buyersPayload.map((buyer) => gatewayBuyerGenerator(gatewayPayload!.id, buyer.id)),
    )
    const gatewayCoproducerSellersPayload = coproducerSellersPayload.length
      ? await Promise.all(
          coproducerSellersPayload.map((coproducer) =>
            gatewaySellerGenerator(gatewayPayload!.id, coproducer.id),
          ),
        )
      : []
    const gatewayAffiliateSellersPayload = affiliateSellersPayload.length
      ? await Promise.all(
          affiliateSellersPayload.map((affiliate) =>
            gatewaySellerGenerator(gatewayPayload!.id, affiliate.id),
          ),
        )
      : []

    // Generate bank accounts for sellers
    const gatewaySellerBankAccountsPayload = gatewaySellerBankAccount.generate
      ? await Promise.all(
          sellersPayload.map(async (_seller) => {
            const bankAccounts = await Promise.all(
              Array.from({ length: gatewaySellerBankAccount.number || 1 }, () =>
                gatewaySellerBankAccountGenerator(gatewayPayload!.id, _seller.id),
              ),
            )
            return { sellerId: _seller.id, bankAccounts }
          }),
        ).then((results) =>
          results.reduce(
            (acc, { sellerId, bankAccounts }) => {
              acc[sellerId] = bankAccounts
              return acc
            },
            {} as Record<string, Awaited<ReturnType<typeof gatewaySellerBankAccountGenerator>>[]>,
          ),
        )
      : {}

    // Generate buyer cards
    const gatewayBuyerCardsPayload = gatewayBuyerCard.generate
      ? await Promise.all(
          gatewayBuyersPayload.map(async (gatewayBuyer) => {
            const buyerCards = await Promise.all(
              Array.from({ length: gatewayBuyerCard.number || 1 }, (_, i) =>
                gatewayBuyerCardGenerator(gatewayBuyer.id, i === 0),
              ),
            )
            return { buyerId: gatewayBuyer.buyerId, buyerCards }
          }),
        ).then((results) =>
          results.reduce(
            (acc, { buyerId, buyerCards }) => {
              acc[buyerId] = buyerCards
              return acc
            },
            {} as Record<string, Awaited<ReturnType<typeof gatewayBuyerCardGenerator>>[]>,
          ),
        )
      : {}

    // Generate project, product, offer, subscription and transaction
    const projectPayload = await projectGenerator(sellersPayload[0]!.id)
    const productPayload = await productGenerator(sellersPayload[0]!.id, projectPayload.id)
    const offersPayload = await Promise.all(
      Array.from({ length: offer?.number || 1 }, () =>
        offerGenerator(sellersPayload[0]!.id, productPayload.id, offer?.options),
      ),
    )

    let gracePeriod = 0
    if (subscription.generate) {
      gracePeriod = subscription.options?.gracePeriod || 0
    } else if (recurrence.generate) {
      gracePeriod = recurrence.options?.gracePeriod || 0
    }
    const recurrencesPayload =
      subscription.generate || recurrence.generate
        ? await Promise.all(
            offersPayload.map(async (offer) => {
              const recurrences = await Promise.all(
                Array.from({ length: recurrence.number || 1 }, () =>
                  recurrenceGenerator(offer.id, sellersPayload[0]!.id, gracePeriod),
                ),
              )
              const gatewayRecurrences = await Promise.all(
                recurrences.map((recurrence) =>
                  gatewayRecurrenceGenerator(recurrence.id, gatewayPayload!.id),
                ),
              )
              return { offerId: offer.id, recurrences, gatewayRecurrences }
            }),
          ).then((results) =>
            results.reduce(
              (acc, { offerId, recurrences, gatewayRecurrences }) => {
                acc[offerId] = { recurrences, gatewayRecurrences }
                return acc
              },
              {} as Record<
                string,
                {
                  recurrences: Awaited<ReturnType<typeof recurrenceGenerator>>[]
                  gatewayRecurrences: Awaited<ReturnType<typeof gatewayRecurrenceGenerator>>[]
                }
              >,
            ),
          )
        : {}

    const trackingId: string | null =
      subscription.options?.trackingId !== undefined
        ? subscription.options.trackingId
        : (await trackingGenerator()).id
    const subscriptionsPayload = subscription.generate
      ? await Promise.all(
          Array.from({ length: subscription.number || 1 }, () =>
            subscriptionGenerator(
              recurrencesPayload[offersPayload[0]!.id]!.gatewayRecurrences[0]!.id,
              gatewayBuyersPayload[0]!.id,
              gatewayBuyerCardsPayload[gatewayBuyersPayload[0]!.buyerId]?.[0]?.id,
              { ...subscription.options, trackingId },
            ),
          ),
        )
      : []

    const transactionsPayload = transaction.generate
      ? await Promise.all(
          Array.from({ length: transaction.number || 1 }, (_, i) => {
            const subscriptionIndex = i % subscriptionsPayload.length
            return transactionGenerator(
              offersPayload[0]!.id,
              gatewaySellersPayload[0]!.id,
              gatewayBuyersPayload[0]!.id,
              gatewayBuyerCardsPayload[gatewayBuyersPayload[0]!.buyerId]?.[0]?.id,
              transaction.options?.relatedSubscription
                ? subscriptionsPayload[subscriptionIndex]?.id
                : null,
              {
                ...transaction.options,
                amount: transaction.options?.relatedSubscription
                  ? recurrencesPayload[offersPayload[0]!.id]!.recurrences[0]?.amount
                  : transaction.options?.amount,
              },
            )
          }),
        )
      : []

    return {
      gateway: gatewayPayload,
      sellers: sellersPayload,
      gatewaySellers: gatewaySellersPayload,
      gatewaySellerBankAccounts: gatewaySellerBankAccountsPayload,
      buyers: buyersPayload,
      gatewayBuyers: gatewayBuyersPayload,
      gatewayBuyerCards: gatewayBuyerCardsPayload,
      coproducers: coproducerSellersPayload,
      coproducerGatewaySellers: gatewayCoproducerSellersPayload,
      affiliates: affiliateSellersPayload,
      affiliateGatewaySellers: gatewayAffiliateSellersPayload,
      project: projectPayload,
      product: productPayload,
      offers: offersPayload,
      recurrences: recurrencesPayload,
      subscriptions: subscriptionsPayload,
      transactions: transactionsPayload,
    }
  }

  return {
    buyerGenerator,
    cardPayloadGenerator,
    gatewayBuyerCardGenerator,
    gatewayBuyerGenerator,
    gatewayGenerator,
    gatewayRecurrenceGenerator,
    gatewaySellerBankAccountGenerator,
    gatewaySellerGenerator,
    mockBaseGenerator,
    offerGenerator,
    productGenerator,
    projectGenerator,
    recurrenceGenerator,
    sellerGenerator,
    subscriptionGenerator,
    trackingGenerator,
    transactionGenerator,
    userGenerator,
  }
}
