import { tp } from '@clickmax/api-utils'
import { IdSchema, Uuid } from '@clickmax/models/base'
import { OfferSchema, ProductSchema } from '@clickmax/models/products'
import { Type } from '@sinclair/typebox'
import {
  CreateProduct,
  GetAllProductsParams,
  GetAllProductsResponse,
  GetInternalProductResponse,
  GetProductResponse,
  ListInternalProductsResponse,
} from './models.js'

export const ProductRoutes = tp(async (scope) => {
  scope.get(
    '/products',
    {
      schema: {
        tags: ['Product'],
        operationId: 'getProducts',
        querystring: GetAllProductsParams,
        response: { '2xx': GetAllProductsResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user

      const projectId = request.query?.projectId || null
      return this.services.product.getProducts({ ownerId, projectId })
    },
  )

  scope.post(
    '/products',
    {
      schema: {
        tags: ['Product'],
        operationId: 'createProduct',
        body: CreateProduct,
        response: {
          '2xx': Type.Object({
            product: ProductSchema,
            offer: OfferSchema,
          }),
        },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user

      const { product, offer } = await this.services.product.createProduct({
        ...request.body,
        ownerId,
      })

      return { product, offer }
    },
  )

  scope.get(
    '/products/:id',
    {
      schema: {
        tags: ['Product'],
        operationId: 'getProduct',
        params: IdSchema,
        response: { '2xx': GetProductResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request, reply) {
      const { id: ownerId } = request.session.user

      const product = await this.services.product.getProduct({ id: request.params.id, ownerId })

      if (!product) {
        return reply.notFound()
      }

      return product
    },
  )

  scope.delete(
    '/products/:id',
    {
      schema: {
        tags: ['Product'],
        operationId: 'deleteProduct',
        params: IdSchema,
        response: { '2xx': Type.Boolean() },
      },
      onRequest: scope.authorize,
    },
    async function (request, reply) {
      const { id: ownerId } = request.session.user

      const product = await this.services.product.deleteProduct({
        id: request.params.id,
        ownerId,
      })

      if (!product) {
        return reply.notFound()
      }

      return true
    },
  )

  scope.delete(
    '/products/multiple',
    {
      schema: {
        tags: ['Product'],
        operationId: 'deleteMultipleProducts',
        body: Type.Object({ productIds: Type.Array(Uuid) }),
        response: { '2xx': Type.Boolean() },
      },
      onRequest: scope.authorize,
    },
    async function (request, reply) {
      const { id: ownerId } = request.session.user
      const { productIds } = request.body

      if (!productIds.length) {
        return reply.badRequest('No product IDs provided')
      }

      const productsResult = await this.services.product.deleteMultipleProducts({
        productIds,
        ownerId,
      })

      if (productsResult.length !== productIds.length) {
        return reply.notFound(
          `Some product IDs were not found: ${productIds.filter((id) => !productsResult.map((p) => p.id).includes(id)).join(', ')}`,
        )
      }

      return true
    },
  )

  scope.get(
    '/products/internal',
    {
      schema: {
        tags: ['Product'],
        operationId: 'getInternalProducts',
        response: { '2xx': ListInternalProductsResponse },
      },
      onRequest: scope.authorize,
    },
    async function () {
      const products = await this.services.product.getInternalProducts()

      return products
    },
  )

  scope.get(
    '/products/internal/:id',
    {
      schema: {
        tags: ['Product'],
        operationId: 'getInternalProduct',
        params: IdSchema,
        response: { '2xx': GetInternalProductResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const product = await this.services.product.getInternalProduct(request.params.id)

      return product
    },
  )
})
