import { tp } from '@clickmax/api-utils'
import { IdSchema } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import {
  CreateAffiliationsBody,
  CreateAffiliationsResponse,
  GetAffiliatedProductsResponse,
  GetAllAffiliationsResponse,
  MultipleUpdateCommissionBody,
  RegisterAffiliationBody,
  UpdateCommission,
} from './models.js'

export const AffiliationRoutes = tp(async (scope) => {
  scope.get(
    '/affiliations',
    {
      schema: {
        tags: ['Affiliations'],
        operationId: 'getAffiliations',
        response: { '2xx': GetAllAffiliationsResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const affiliations = await this.services.affiliation.getAffiliations(ownerId)
      return affiliations
    },
  )

  scope.get(
    '/affiliated-products',
    {
      schema: {
        tags: ['Affiliations'],
        operationId: 'getAffiliatedProducts',
        response: { '2xx': GetAffiliatedProductsResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId, email } = request.session.user
      const affiliatedProducts = await this.services.affiliation.getAffiliatedProducts(
        ownerId,
        email!,
        this.log,
      )
      return affiliatedProducts
    },
  )

  scope.post(
    '/affiliations',
    {
      schema: {
        tags: ['Affiliations'],
        operationId: 'createAffiliations',
        body: CreateAffiliationsBody,
        response: { '2xx': CreateAffiliationsResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const affiliations = await this.services.affiliation.createAffiliations(ownerId, request.body)
      return affiliations
    },
  )

  scope.put(
    '/affiliations/:id',
    {
      schema: {
        tags: ['Affiliations'],
        operationId: 'updateCommission',
        body: UpdateCommission,
        params: IdSchema,
        response: { '2xx': Type.Boolean() },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: affiliationId } = request.params
      const updateResponse = await this.services.affiliation.updateCommission(
        affiliationId,
        request.body,
      )
      return updateResponse
    },
  )

  scope.put(
    '/affiliations/commissions',
    {
      schema: {
        tags: ['Affiliations'],
        operationId: 'multipleUpdateCommission',
        body: MultipleUpdateCommissionBody,
        response: { '2xx': Type.Boolean() },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const updateResponse = await this.services.affiliation.multipleUpdateCommission(
        ownerId,
        request.body,
      )
      return updateResponse
    },
  )

  scope.post(
    '/affiliations/register',
    {
      schema: {
        tags: ['Affiliations'],
        operationId: 'registerAffiliation',
        response: { '2xx': Type.Boolean() },
        body: RegisterAffiliationBody,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: affiliateId, email } = request.session.user
      const { hash } = request.body
      const registerAffiliationResponse = await this.services.affiliation.registerAffiliation(
        affiliateId,
        hash,
        email!,
      )
      return registerAffiliationResponse
    },
  )

  scope.delete(
    '/affiliations/:id',
    {
      schema: {
        tags: ['Affiliations'],
        operationId: 'deleteAffiliation',
        response: { '2xx': Type.Boolean() },
        params: IdSchema,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const { id: affiliationId } = request.params
      const deleteAffiliationResponse = await this.services.affiliation.deleteAffiliation(
        affiliationId,
        ownerId,
      )
      return deleteAffiliationResponse
    },
  )
})
