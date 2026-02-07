import { tp } from '@clickmax/api-utils'
import { IdSchema, PaginateOutputSchema } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import {
  CreateProjectAffiliationBody,
  CreateProjectAffiliationResponse,
  FiltersSchema,
  GetAffiliateSalesHistoryParams,
  GetAffiliateSalesHistoryResponse,
  GetPendingRequestsResponse,
  GetProjectAffiliationsResponse,
  PaginationParams,
  UpdateApprovalStatusBody,
} from './models.js'

export const ProjectAffiliationRoutes = tp(async (scope) => {
  scope.post(
    '/project-affiliation',
    {
      schema: {
        tags: ['ProjectAffiliations'],
        operationId: 'createProjectAffiliation',
        body: CreateProjectAffiliationBody,
        response: { '2xx': CreateProjectAffiliationResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: affiliateId } = request.session.user
      const { projectId, requestMessage } = request.body
      return await this.services.projectAffiliation.createProjectAffiliation(
        affiliateId,
        projectId,
        requestMessage,
        request.log,
        request.headers.cookie!,
      )
    },
  )
  scope.put(
    '/project-affiliation/approval',
    {
      schema: {
        tags: ['ProjectAffiliations'],
        operationId: 'updateApprovalStatus',
        body: UpdateApprovalStatusBody,
        response: { '2xx': Type.Boolean() },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const { affiliateId, projectId, newStatus } = request.body
      return await this.services.projectAffiliation.updateApprovalStatus(
        ownerId,
        affiliateId,
        projectId,
        newStatus,
        request.headers.cookie!,
        request.log,
      )
    },
  )

  scope.get(
    '/project-affiliation/requests',
    {
      schema: {
        tags: ['ProjectAffiliations'],
        operationId: 'getPendingRequests',
        response: { '2xx': PaginateOutputSchema(GetPendingRequestsResponse) },
        querystring: PaginationParams,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { order = 'asc', page = 1, perPage = 10 } = request.query
      const { id: ownerId } = request.session.user
      return await this.services.projectAffiliation.getPendingRequests(ownerId, order, {
        page,
        perPage,
      })
    },
  )

  scope.post(
    '/project-affiliation/list',
    {
      schema: {
        tags: ['ProjectAffiliations'],
        operationId: 'getProjectAffiliations',
        response: { '2xx': GetProjectAffiliationsResponse },
        querystring: Type.Object({
          ...PaginationParams.properties,
        }),
        body: FiltersSchema,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { order = 'asc', page = 1, perPage = 10 } = request.query
      const filters = request.body
      const { id: ownerId } = request.session.user
      return await this.services.projectAffiliation.getPaginatedProjectAffiliations(
        ownerId,
        order,
        { page, perPage },
        filters,
      )
    },
  )

  scope.get(
    '/project-affiliation/:id/affiliate/:affiliateId',
    {
      schema: {
        tags: ['ProjectAffiliations'],
        operationId: 'getAffiliateSalesHistory',
        response: { '2xx': GetAffiliateSalesHistoryResponse },
        params: GetAffiliateSalesHistoryParams,
        querystring: Type.Object({
          ...PaginationParams.properties,
          client: Type.Optional(Type.String()),
        }),
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: projectId, affiliateId } = request.params
      const { order = 'asc', page = 1, perPage = 10, client } = request.query
      return await this.services.projectAffiliation.getAffiliateSalesHistory(
        projectId,
        affiliateId,
        order,
        { page, perPage },
        client,
      )
    },
  )

  scope.delete(
    '/project-affiliation/:id/owner',
    {
      schema: {
        tags: ['ProjectAffiliations'],
        operationId: 'deleteProjectAffiliationOwner',
        response: { '2xx': Type.Boolean() },
        params: IdSchema,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: projectId } = request.params
      const { id: ownerId } = request.session.user

      const [
        deleteProjectAffiliationResult,
        deleteMultipleAffiliationsResult,
        deleteAffiliatesProjectsResult,
      ] = await Promise.all([
        this.services.projectAffiliation.deleteProjectAffiliation(projectId, ownerId, null),
        this.services.affiliation.deleteMultipleAffiliations(projectId, ownerId, null),
        this.services.projectAffiliation.deleteAffiliatesProjects(
          projectId,
          ownerId,
          request.headers.cookie!,
        ),
      ])

      // O processamento é feito de forma separada porque as chamadas acima
      // dependem de dados que serão deletados nas chamadas abaixo
      const [deleteDuplicatedProjectResult, deleteOffersResult] = await Promise.all([
        this.services.projectAffiliation.deleteDuplicatedProject(projectId, ownerId, null),
        this.services.affiliationOffer.deleteOffers(projectId, ownerId, request.headers.cookie!),
      ])

      const deleteConfigResult = await this.services.affiliationConfig.deleteConfig(
        projectId,
        ownerId,
      )

      return Boolean(
        deleteProjectAffiliationResult &&
          deleteMultipleAffiliationsResult &&
          deleteAffiliatesProjectsResult &&
          deleteDuplicatedProjectResult &&
          deleteOffersResult &&
          deleteConfigResult,
      )
    },
  )

  scope.delete(
    '/project-affiliation/:id/affiliate',
    {
      schema: {
        tags: ['ProjectAffiliations'],
        operationId: 'deleteProjectAffiliationAffiliate',
        response: { '2xx': Type.Boolean() },
        params: IdSchema,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: projectId } = request.params
      const { id: affiliateId } = request.session.user

      const [
        deleteProjectAffiliationResult,
        deleteMultipleAffiliationsResult,
        deleteDuplicatedProjectResult,
      ] = await Promise.all([
        this.services.projectAffiliation.deleteProjectAffiliation(projectId, null, affiliateId),
        this.services.affiliation.deleteMultipleAffiliations(projectId, null, affiliateId),
        this.services.projectAffiliation.deleteDuplicatedProject(projectId, null, affiliateId),
      ])

      return (
        deleteProjectAffiliationResult &&
        deleteMultipleAffiliationsResult &&
        deleteDuplicatedProjectResult
      )
    },
  )
})
