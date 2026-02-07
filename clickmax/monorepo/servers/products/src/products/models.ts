import { Uuid } from '@clickmax/models/base'
import { OfferSchema, ProductSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

export type GetAllProductsParams = Static<typeof GetAllProductsParams>
export const GetAllProductsParams = Type.Object({
  projectId: Type.Optional(Uuid),
})

export type GetAllProductsResponse = Static<typeof GetAllProductsResponse>
export const GetAllProductsResponse = Type.Array(
  Type.Object({
    id: ProductSchema.properties.id,
    name: ProductSchema.properties.name,
    productType: ProductSchema.properties.type,
    offers: Type.Array(
      Type.Object({
        id: OfferSchema.properties.id,
        name: OfferSchema.properties.name,
        isMain: OfferSchema.properties.isMain,
        hash: OfferSchema.properties.hash,
        externalUrl: OfferSchema.properties.externalUrl,
        internalUrl: Type.Optional(Type.String()),
        currency: OfferSchema.properties.currency,
        originalPrice: OfferSchema.properties.originalPrice,
        newPrice: OfferSchema.properties.newPrice,
        type: OfferSchema.properties.type,
        status: OfferSchema.properties.status,
        createdAt: OfferSchema.properties.createdAt,
        thumbnail: Type.String(),
        incompleteReason: Type.Array(Type.String()),
        isRecurrent: OfferSchema.properties.isRecurrent,
        recurrentInterval: Type.Optional(Type.Integer()),
        requiredAddress: OfferSchema.properties.requiredAddress,
      }),
    ),
  }),
)

export type GetInternalProductResponse = Static<typeof GetInternalProductResponse>
export const GetInternalProductResponse = Type.Object({
  id: ProductSchema.properties.id,
  name: ProductSchema.properties.name,
})

export type ListInternalProductsResponse = Static<typeof ListInternalProductsResponse>
export const ListInternalProductsResponse = Type.Array(GetInternalProductResponse)

export type GetProductResponse = Static<typeof GetProductResponse>
export const GetProductResponse = Type.Object({
  id: ProductSchema.properties.id,
  name: ProductSchema.properties.name,
  offers: Type.Array(
    Type.Object({
      id: OfferSchema.properties.id,
      name: OfferSchema.properties.name,
      isMain: OfferSchema.properties.isMain,
      externalUrl: OfferSchema.properties.externalUrl,
      internalUrl: Type.Optional(Type.String()),
      thumbnail: Type.String(),
      currency: OfferSchema.properties.currency,
      originalPrice: OfferSchema.properties.originalPrice,
      newPrice: OfferSchema.properties.newPrice,
      type: OfferSchema.properties.type,
      incompleteReason: Type.Array(Type.String()),
    }),
  ),
})

export type CreateProduct = Static<typeof CreateProduct>
export const CreateProduct = Type.Object({
  projectId: ProductSchema.properties.projectId,
  productType: Type.Optional(ProductSchema.properties.type),
  name: OfferSchema.properties.name,
  type: Type.Optional(OfferSchema.properties.type),
  currency: OfferSchema.properties.currency,
  originalPrice: OfferSchema.properties.originalPrice,
  newPrice: OfferSchema.properties.newPrice,
  externalUrl: OfferSchema.properties.externalUrl,
  description: OfferSchema.properties.description,
  language: OfferSchema.properties.language,
  country: OfferSchema.properties.country,
  limitToRefund: OfferSchema.properties.limitToRefund,
  paymentConfig: Type.Optional(OfferSchema.properties.paymentMethods),
})

export type UpdateProduct = Static<typeof UpdateProduct>
export const UpdateProduct = Type.Object({
  id: ProductSchema.properties.id,
  productType: ProductSchema.properties.type,
})
