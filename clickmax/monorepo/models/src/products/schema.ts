import { type Static, Type } from '@sinclair/typebox'
import type { Selectable } from 'kysely'
import {
  AscDescSchema,
  assertSchema,
  DateSchema,
  EmailSchema,
  HttpsSchema,
  MakeEnum,
  Nullable,
  Uuid,
} from '../base/schema.js'
import type {
  Coproductions,
  Deliverables,
  OfferDeliverables,
  Offers,
  OffersSupportEmail,
  Products,
} from './types.js'
import {
  CoproductionStatus,
  DeliverablesCategory,
  OfferCurrency,
  OfferStatus,
  OfferType,
  ProductType,
} from './types.js'

declare global {
  export namespace KyselyTypes {
    export type ProductsOfferPaymentMethod = Static<typeof ProductsOfferPaymentMethodSchema>
    export type ProductsOfferMembershipData = Static<typeof ProductsOfferMembershipDataSchema>
    export type ProductsOfferAdditionalInfo = Static<typeof ProductsOfferAdditionalInfoSchema>
    export type ProductsOfferCheckoutImages = Static<typeof ProductsOfferCheckoutImagesSchema>
    export type ProductsDeliverableEvent = Static<typeof ProductsDeliverableEventSchema>
    export type ProductsDeliverableEmail = Static<typeof ProductsDeliverableEmailSchema>
    export type ProductsDeliverableMembership = Static<typeof ProductsDeliverableMembershipSchema>
    export type ProductsDeliverableLinks = Static<typeof ProductsDeliverableLinksSchema>
  }
}

export const CommissionSchema = Type.Integer({ minimum: 1, maximum: 99 })

export const ProductTypeSchema = MakeEnum(ProductType)

assertSchema<typeof ProductSchema, Selectable<Products>>(true)
export const ProductSchema = Type.Object({
  id: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  name: Type.String(),
  type: ProductTypeSchema,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

// Esse tipo é de um JSON, logo a SSOT é esse schema
export const ImageSchema = Type.Object({
  path: Type.String(),
  order: Type.Integer({ minimum: 0 }),
})

export const OfferTypeSchema = MakeEnum(OfferType)

export const OfferCurrencySchema = MakeEnum(OfferCurrency)

export const OfferStatusSchema = MakeEnum(OfferStatus)

export const DeliverablesCategorySchema = MakeEnum(DeliverablesCategory)

// Esse tipo é de um JSON, logo a SSOT é esse schema
export const ProductsOfferPaymentMethodSchema = Type.Union([
  Type.Object({
    pix: Type.Object({ active: Type.Boolean() }),
    boleto: Type.Object({ active: Type.Boolean() }),
    credit: Type.Object({
      active: Type.Boolean(),
      installments: Nullable(Type.Integer({ minimum: 1, maximum: 12 })),
    }),
    recurrence: Type.Null(),
  }),
  Type.Object({
    pix: Type.Object({ active: Type.Literal(false) }),
    boleto: Type.Object({ active: Type.Literal(false) }),
    credit: Type.Object({ active: Type.Literal(true) }),
    recurrence: Type.Object({
      frequency: Type.String(),
      interval: Type.Integer({ minimum: 0 }),
      duration: Type.Integer({ minimum: 0 }),
      tolerancePeriod: Type.Integer({ minimum: 0 }),
      gracePeriod: Type.Integer({ minimum: 0 }),
    }),
  }),
])

// Esse tipo é de um JSON, logo a SSOT é esse schema
export const ProductsOfferMembershipDataSchema = Type.Object({
  tokens: Nullable(
    Type.Object({
      apiKey: Type.String(),
      apiSecret: Nullable(Type.String()),
    }),
  ),
  url: Nullable(Type.String()),
  productId: Nullable(Type.String()),
  platform: Nullable(Type.String()),
  adminAccess: Nullable(
    Type.Object({
      email: Type.String(),
      password: Type.String(),
      link: Type.String(),
    }),
  ),
})

// Esse tipo é de um JSON, logo a SSOT é esse schema
export const ProductsOfferCheckoutImagesSchema = Type.Object({
  side: Type.Object({
    title: Nullable(Type.String()),
    type: Nullable(Type.String()),
    size: Nullable(Type.String()),
  }),
  cover: Type.Object({
    title: Nullable(Type.String()),
    type: Nullable(Type.String()),
    size: Nullable(Type.String()),
  }),
  product: Nullable(
    Type.Object({
      title: Nullable(Type.String()),
      type: Nullable(Type.String()),
      size: Nullable(Type.String()),
    }),
  ),
})

// Esse tipo é de um JSON, logo a SSOT é esse schema
export const ProductsOfferAdditionalInfoSchema = Type.Record(Type.String(), Type.Unknown())

export const ProductsDeliverableEventSchema = Type.Object({
  startDate: DateSchema,
  endDate: DateSchema,
  startTime: Type.String(),
  endTime: Type.String(),
})

export const ProductsDeliverableEmailSchema = Type.Object({
  bodyText: Type.String(),
  buttonText: Type.String(),
})

export const ProductsDeliverableMembershipSchema = Type.Object({
  tokens: Type.Object({
    apiKey: Type.String(),
    apiSecret: Nullable(Type.String()),
  }),
  productId: Type.String(),
  platform: Type.String(),
  adminAccess: Type.Object({
    email: Type.String(),
    password: Type.String(),
    link: Type.String(),
  }),
})

export const ProductsDeliverableLinksSchema = Type.Object({
  title: Type.String(),
  url: HttpsSchema,
})

assertSchema<typeof OfferSchema, Selectable<Offers>>(true)
export const OfferSchema = Type.Object({
  id: Uuid,
  ownerId: Uuid,
  productId: Uuid,
  isMain: Type.Boolean(),
  hash: Type.String(),
  externalUrl: Nullable(HttpsSchema),
  name: Type.String(),
  description: Nullable(Type.String()),
  language: Nullable(Type.String()),
  country: Nullable(Type.String()),
  limitToRefund: Nullable(Type.Integer()),
  supportEmail: Nullable(Type.String()),
  currency: OfferCurrencySchema,
  originalPrice: Type.Integer({ minimum: 0 }),
  newPrice: Nullable(Type.Integer({ minimum: 0 })),
  showTimer: Type.Boolean(),
  requiredAddress: Type.Boolean({ default: true }),
  checkoutImages: ProductsOfferCheckoutImagesSchema,
  type: OfferTypeSchema,
  status: OfferStatusSchema,
  paymentMethods: ProductsOfferPaymentMethodSchema,
  membershipData: ProductsOfferMembershipDataSchema,
  additionalInfo: ProductsOfferAdditionalInfoSchema,
  isRecurrent: Type.Boolean(),
  defaultCommission: Nullable(CommissionSchema),
  defaultInstallment: Type.Integer({ minimum: 0, maximum: 12 }),
  salesCount: Type.Integer({ minimum: 0 }),
  firstSaleAt: Nullable(DateSchema),
  pendingModeration: Type.Boolean({ default: false }),
  refusedReason: Nullable(Type.String()),
  moderatorId: Nullable(Uuid),
  moderatedAt: Nullable(DateSchema),
  internalNotes: Nullable(Type.String()),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
  offerSupportEmailId: Nullable(Uuid),
})

assertSchema<typeof DeliverableSchema, Selectable<Deliverables>>(true)
export const DeliverableSchema = Type.Object({
  id: Uuid,
  ownerId: Uuid,
  url: Nullable(HttpsSchema),
  title: Nullable(Type.String()),
  description: Nullable(Type.String()),
  type: Nullable(Type.String()),
  size: Nullable(Type.String()),
  category: DeliverablesCategorySchema,
  event: Nullable(ProductsDeliverableEventSchema),
  email: Nullable(ProductsDeliverableEmailSchema),
  membership: Nullable(ProductsDeliverableMembershipSchema),
  links: Type.Array(ProductsDeliverableLinksSchema),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof OfferDeliverableSchema, Selectable<OfferDeliverables>>(true)
export const OfferDeliverableSchema = Type.Object({
  deliverablesId: Uuid,
  offerId: Uuid,
})

export const CoproductionStatusSchema = MakeEnum(CoproductionStatus)

assertSchema<typeof CoproductionSchema, Selectable<Coproductions>>(true)
export const CoproductionSchema = Type.Object({
  id: Uuid,
  email: Type.String(),
  commission: CommissionSchema,
  status: CoproductionStatusSchema,
  ownerId: Uuid,
  offerId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

export type OffersOrderBy = Static<typeof OffersOrderBy>
export const OffersOrderBy = Type.Partial(
  Type.Object({
    name: AscDescSchema,
    price: AscDescSchema,
    salesCount: AscDescSchema,
    createdAt: AscDescSchema,
    updatedAt: AscDescSchema,
    moderatedAt: AscDescSchema,
    firstSaleAt: AscDescSchema,
  }),
)

assertSchema<typeof OffersSupportEmailSchema, Selectable<OffersSupportEmail>>(true)
export const OffersSupportEmailSchema = Type.Object({
  id: Uuid,
  email: EmailSchema,
  ownerId: Uuid,
  verifiedAt: Nullable(DateSchema),
  /// String, pode não ser UUID.
  token: Nullable(Type.String()),
})

export const OFFER_TYPE_TRANSLATIONS: Record<Static<typeof OfferTypeSchema>, string> = {
  community: 'Comunidade',
  course: 'Curso Online',
  ebook: 'Ebook',
  event: 'Evento',
  physical: 'Produto Físico',
  other: 'Outros',
  services: 'Serviços',
  software: 'Software',
  consultancy: 'Consultoria',
  mentorship: 'Mentoria',
}
