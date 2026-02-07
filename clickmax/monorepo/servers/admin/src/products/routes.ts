import { tp } from '@clickmax/api-utils'
import { IdSchema, PaginateOutputSchema } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import {
  AggregatorsRequest,
  AggregatorsResponse,
  GetProductRequest,
  GetProductResponse,
  GetProductsResponse,
  UpdateProductRequest,
} from './models.js'

export const ProductsRoutes = tp(async (scope) => {
  scope.get(
    '/products/aggregators',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        tags: ['Products'],
        operationId: 'productsAggregators',
        querystring: AggregatorsRequest,
        response: { '2xx': AggregatorsResponse },
      },
    },
    async function (req) {
      return await this.adminServices.products.aggregators(req.query.dateFilter)
    },
  )

  scope.post(
    '/products',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        operationId: 'getProducts',
        tags: ['Products'],
        body: GetProductRequest,
        response: { '2xx': PaginateOutputSchema(GetProductsResponse) },
      },
    },
    async function (req) {
      return await this.adminServices.products.getProducts(req.body)
    },
  )

  scope.get(
    '/products/:id',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        operationId: 'getProduct',
        tags: ['Products'],
        params: IdSchema,
        response: { '2xx': GetProductResponse },
      },
    },
    async function (req) {
      return await this.adminServices.products.getProduct(req.params.id)
    },
  )

  scope.put(
    '/products/:id',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        operationId: 'updateProduct',
        tags: ['Products'],
        params: IdSchema,
        body: UpdateProductRequest,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      const { id } = req.session.user

      return await this.adminServices.products.updateProduct(req.params.id, req.body, id, req.log)
    },
  )
})
