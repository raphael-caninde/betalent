import { UsersSchema } from '@clickmax/models/api'
import { DateSchema, Uuid } from '@clickmax/models/base'
import {
  BuyerSchema,
  CustomCheckoutSchema,
  GatewayBuyerCardSchema,
} from '@clickmax/models/payments'
import { OfferSchema, ProductsOfferPaymentMethodSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'
import { CreateCard } from '../cards/models.js'
import { TransactionStatus } from '../transactions/models.js'

export type UTMs = Static<typeof UTMs>
export const UTMs = Type.Object({
  utmSource: Type.Optional(Type.String()),
  utmMedium: Type.Optional(Type.String()),
  utmCampaign: Type.Optional(Type.String()),
  utmTerm: Type.Optional(Type.String()),
  utmContent: Type.Optional(Type.String()),
  pageId: Type.Optional(Uuid),
})

export type CheckoutOfferBuyer = Static<typeof CheckoutOfferBuyer>
export const CheckoutOfferBuyer = Type.Object({
  name: BuyerSchema.properties.name,
  email: BuyerSchema.properties.email,
  document: BuyerSchema.properties.document,
  telephone: BuyerSchema.properties.telephone,
  address: BuyerSchema.properties.address,
})

export type CheckoutOffer = Static<typeof CheckoutOffer>
export const CheckoutOffer = Type.Intersect([
  Type.Object({
    offer: Type.String(),
    recaptcha: Type.String(),
    fingerprint: Type.String(),
    buyer: Type.Optional(
      Type.Object({
        name: BuyerSchema.properties.name,
        email: BuyerSchema.properties.email,
        document: BuyerSchema.properties.document,
        telephone: BuyerSchema.properties.telephone,
        address: BuyerSchema.properties.address,
      }),
    ),
    orderBumpIds: Type.Optional(Type.Array(Type.String())),
    affiliateHash: Type.Optional(Type.String()),
    linkCheckout: Type.String(),
  }),
  UTMs,
  Type.Union([
    Type.Object({
      type: Type.Literal('credit'),
      installments: Type.Integer({ minimum: 1, maximum: 12 }),
      cards: Type.Optional(Type.Record(Type.String(), CreateCard)),
    }),
    Type.Object({
      type: Type.Literal('pix'),
    }),
    Type.Object({
      type: Type.Literal('boleto'),
    }),
  ]),
])

export type CheckoutResponse = Static<typeof CheckoutResponse>
export const CheckoutResponse = Type.Intersect([
  Type.Object({
    id: Type.String(),
    totalAmount: Type.Integer({ minimum: 0 }),
  }),
  Type.Union([
    Type.Object({
      type: Type.Literal('credit'),
    }),
    Type.Object({
      type: Type.Literal('boleto'),
      boletoUrl: Type.String(),
      barcode: Type.String(),
    }),
    Type.Object({
      type: Type.Literal('pix'),
      qrcodeUrl: Type.String(),
      code: Type.String(),
      expirationDateTime: Type.Optional(DateSchema),
    }),
    Type.Object({
      type: Type.Literal('subscription'),
    }),
  ]),
])

export type OfferPaymentMethod = Static<typeof OfferPaymentMethod>
export const OfferPaymentMethod = Type.Union([
  Type.Composite([
    Type.Pick(ProductsOfferPaymentMethodSchema.anyOf[1], ['pix', 'boleto', 'recurrence']),
    Type.Object({
      credit: Type.Object({
        active: ProductsOfferPaymentMethodSchema.anyOf[1].properties.credit.properties.active,
        installments: Type.Array(
          Type.Object({
            installment: Type.Integer({ minimum: 1, maximum: 12 }),
            value: Type.Integer({ minimum: 0 }),
          }),
        ),
      }),
    }),
  ]),
  Type.Composite([
    Type.Omit(ProductsOfferPaymentMethodSchema.anyOf[0], ['credit']),
    Type.Object({
      credit: Type.Object({
        active: ProductsOfferPaymentMethodSchema.anyOf[0].properties.credit.properties.active,
        installments: Type.Array(
          Type.Object({
            installment: Type.Integer({ minimum: 1, maximum: 12 }),
            value: Type.Integer({ minimum: 0 }),
          }),
        ),
      }),
    }),
  ]),
])

export type CheckoutOfferBody = Static<typeof CheckoutOfferBody>
export const CheckoutOfferBody = Type.Object({
  id: OfferSchema.properties.id,
  ownerId: OfferSchema.properties.ownerId,
  name: OfferSchema.properties.name,
  originalPrice: OfferSchema.properties.originalPrice,
  newPrice: OfferSchema.properties.newPrice,
  isRecurrent: OfferSchema.properties.isRecurrent,
  description: OfferSchema.properties.description,
  requiredAddress: OfferSchema.properties.requiredAddress,
  paymentMethods: OfferSchema.properties.paymentMethods,
  additionalInfo: OfferSchema.properties.additionalInfo,
  hash: OfferSchema.properties.hash,
  productId: OfferSchema.properties.productId,
  projectId: Uuid,
  supportEmail: OfferSchema.properties.supportEmail,
})

export type GetCheckoutResponse = Static<typeof GetCheckoutResponse>
export const GetCheckoutResponse = Type.Object({
  oneClickBuy: Type.Optional(
    Type.Object({
      name: BuyerSchema.properties.name,
      email: BuyerSchema.properties.email,
      document: BuyerSchema.properties.document,
      telephone: BuyerSchema.properties.telephone,
      address: BuyerSchema.properties.address,
      card: Type.Optional(
        Type.Object({
          brand: GatewayBuyerCardSchema.properties.brand,
          lastDigits: GatewayBuyerCardSchema.properties.lastDigits,
        }),
      ),
    }),
  ),
  orderBumps: Type.Array(
    Type.Object({
      id: OfferSchema.properties.id,
      name: OfferSchema.properties.name,
      description: OfferSchema.properties.description,
      originalPrice: OfferSchema.properties.originalPrice,
      newPrice: OfferSchema.properties.newPrice,
      thumbnailImage: Type.String(),
      installments: Type.Array(
        Type.Object({
          installment: Type.Integer({ minimum: 1, maximum: 12 }),
          value: Type.Integer({ minimum: 0 }),
        }),
      ),
    }),
  ),
  isPreview: Type.Boolean(),
  isSellerPending: Type.Boolean(),
  isAnyOfferPending: Type.Boolean(),
  isRecurrent: Type.Boolean(),
  name: OfferSchema.properties.name,
  requiredAddress: OfferSchema.properties.requiredAddress,
  description: OfferSchema.properties.description,
  methods: OfferPaymentMethod,
  showTimer: OfferSchema.properties.showTimer,
  originalPrice: OfferSchema.properties.originalPrice,
  newPrice: OfferSchema.properties.newPrice,
  thumbnailImage: Type.String(),
  coverImage: Type.Optional(Type.String()),
  sideImage: Type.Optional(Type.String()),
  defaultInstallment: OfferSchema.properties.defaultInstallment,
  configs: Type.Optional(
    Type.Intersect([
      CustomCheckoutSchema.properties.configs,
      Type.Object({
        orderBump: Type.Object({
          ids: Type.Array(Type.String()),
          required: Type.Optional(Type.Array(Type.String())),
          showOrderBump: Type.Boolean(),
          cardStyle: Type.Union([Type.Literal('classic'), Type.Literal('modern')]),
          showImage: Type.Boolean(),
          showDescription: Type.Boolean(),
          descriptionOrderBump: Type.Array(Type.String()),
          headerDescription: Type.Optional(Type.String()),
          backgroundColor: Type.String(),
          borderColor: Type.String(),
          backgroundColorItem: Type.Optional(Type.String()),
          borderColorItem: Type.Optional(Type.String()),
          typography: Type.Object({
            fontFamily: Type.String(),
            fontSize: Type.String(),
            titleColor: Type.String(),
            descriptionFontSize: Type.String(),
            descriptionColor: Type.String(),
          }),
          price: Type.Object({
            baseColor: Type.String(),
            initBaseColor: Type.String(),
            valueColor: Type.String(),
          }),
          showCategoryTitle: Type.Boolean(),
          categoryTitle: Type.String(),
        }),
      }),
    ]),
  ),
  isAffiliationSuspended: Type.Boolean(),
  isOTO: Type.Boolean(),
})

export type GetCheckoutDetailsResponse = Static<typeof GetCheckoutDetailsResponse>
export const GetCheckoutDetailsResponse = Type.Intersect([
  Type.Object({
    status: TransactionStatus,
    amount: Type.Integer({ minimum: 0 }),
    buyerEmail: Type.String(),
    sellerName: Type.String(),
    sellerEmail: Type.String(),
    createdAt: DateSchema,
    product: Type.String(),
    thumbnailImage: Type.String(),
    coverImage: Type.Optional(Type.String()),
  }),
  Type.Union([
    Type.Object({
      type: Type.Literal('subscription'),
    }),
    Type.Object({
      type: Type.Literal('credit'),
    }),
    Type.Object({
      type: Type.Literal('boleto'),
      boletoUrl: Type.String(),
      barcode: Type.String(),
    }),
    Type.Object({
      type: Type.Literal('pix'),
      qrcodeUrl: Type.String(),
      code: Type.String(),
    }),
  ]),
])

export type TrackCheckoutLeadBody = Static<typeof TrackCheckoutLeadBody>
export const TrackCheckoutLeadBody = Type.Composite([
  Type.Object({
    hash: OfferSchema.properties.hash,
    email: UsersSchema.properties.email,
    fullName: Type.Optional(Type.String()),
    telephone: Type.Optional(UsersSchema.properties.phone),
    funnelCreatedLead: Type.Boolean({ default: false }),
  }),
  UTMs,
])

export type CheckExistingBuyerAndCardBody = Static<typeof CheckExistingBuyerAndCardBody>
export const CheckExistingBuyerAndCardBody = Type.Object({
  email: Type.Optional(UsersSchema.properties.email),
  card: Type.Pick(CreateCard, [
    'brand',
    'lastDigits',
    'firstDigits',
    'expirationMonth',
    'expirationYear',
  ]),
  recaptcha: Type.String(),
  fingerprint: Type.String(),
})

export type CheckExistingBuyerAndCardResponse = Static<typeof CheckExistingBuyerAndCardResponse>
export const CheckExistingBuyerAndCardResponse = Type.Object({
  buyer: Type.Optional(
    Type.Object({
      id: Type.String(),
      gatewayBuyerId: Type.String(),
      externalId: Type.String(),
    }),
  ),
  card: Type.Optional(
    Type.Object({
      id: Type.String(),
      externalId: Type.String(),
    }),
  ),
})

export type CreateCardRefusedEventBody = Static<typeof CreateCardRefusedEventBody>
export const CreateCardRefusedEventBody = Type.Object({
  buyerEmail: BuyerSchema.properties.email,
  buyerName: BuyerSchema.properties.name,
  buyerTelephone: BuyerSchema.properties.telephone,
  offerHash: OfferSchema.properties.hash,
  cardLastDigits: Type.String(),
  fingerprint: Type.String(),
  recaptcha: Type.String(),
  error: Type.Unknown(),
})

export type CheckoutDebt = Static<typeof CheckoutDebt>
export const CheckoutDebt = Type.Intersect([
  Type.Object({
    transactionsIds: Type.Array(Type.String()),
  }),
  Type.Union([
    Type.Object({
      type: Type.Literal('credit'),
      installments: Type.Integer({ minimum: 1, maximum: 12 }),
      cards: Type.Optional(Type.Record(Type.String(), CreateCard)),
    }),
    Type.Object({
      type: Type.Literal('pix'),
    }),
    Type.Object({
      type: Type.Literal('boleto'),
    }),
  ]),
])

export type CheckoutDebtResponse = Static<typeof CheckoutDebtResponse>
export const CheckoutDebtResponse = Type.Intersect([
  Type.Object({
    id: Type.String(),
    totalAmount: Type.Integer({ minimum: 0 }),
  }),
  Type.Union([
    Type.Object({
      type: Type.Literal('credit'),
    }),
    Type.Object({
      type: Type.Literal('boleto'),
      boletoUrl: Type.String(),
      barcode: Type.String(),
    }),
    Type.Object({
      type: Type.Literal('pix'),
      qrcodeUrl: Type.String(),
      code: Type.String(),
      expirationDateTime: Type.Optional(DateSchema),
    }),
  ]),
])
