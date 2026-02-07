import { tp } from '@clickmax/api-utils'
import { AffiliationSchema } from '@clickmax/models/affiliates'
import { IdSchema, Uuid } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import {
  CreateOrUpdateConfigBody,
  DuplicatedByConfigResponse,
  FullConfigResponse,
  GetAffiliatedProjectsResponse,
  GetAssetsForSelectionResponse,
  GetCloakersForSelectionBody,
  GetCloakersForSelectionResponse,
  GetFlowsForSelectionResponse,
  GetFunnelsForSelectionResponse,
  GetOwnerProjectsResponse,
  GetPagesForSelectionResponse,
  SaveThumbnailUrlBody,
  UploadConfigThumbnailBody,
  UploadConfigThumbnailResponse,
} from './models.js'

export const AffiliationConfigRoutes = tp(async (scope) => {
  scope.get(
    '/configs/:id',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'getConfig',
        params: IdSchema,
        response: { '2xx': FullConfigResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: projectId } = request.params
      return await this.services.affiliationConfig.getConfigByProjectId(projectId)
    },
  )

  scope.post(
    '/configs',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'createOrUpdateConfig',
        response: { '2xx': FullConfigResponse },
        body: CreateOrUpdateConfigBody,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      return await this.services.affiliationConfig.createOrUpdateConfig(
        ownerId,
        request.body,
        request.log,
        request.headers.cookie,
      )
    },
  )

  scope.put(
    '/configs/is-active',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'handleConfigActivation',
        response: { '2xx': Type.Boolean() },
        body: Type.Object({ projectId: Uuid, isActive: Type.Boolean() }),
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const { projectId, isActive } = request.body
      return await this.services.affiliationConfig.handleConfigActivation(
        ownerId,
        projectId,
        isActive,
        request.log,
      )
    },
  )

  scope.put(
    '/configs/suspend-affiliate',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'handleSingleAffiliateActivation',
        response: { '2xx': Type.Boolean() },
        body: Type.Object({
          projectId: Uuid,
          isActive: Type.Boolean(),
          affiliateId: Uuid,
        }),
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const { projectId, isActive, affiliateId } = request.body
      return await this.services.affiliationConfig.handleSingleAffiliateActivation(
        ownerId,
        projectId,
        isActive,
        affiliateId,
        request.log,
      )
    },
  )

  scope.post(
    '/configs/seed',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'createOrUpdateConfigSeed',
        response: { '2xx': FullConfigResponse },
        body: Type.Object({ ...CreateOrUpdateConfigBody.properties, ownerId: Type.String() }),
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { ownerId, ...dto } = request.body
      return await this.services.affiliationConfig.createOrUpdateConfig(ownerId, dto, request.log)
    },
  )

  scope.post(
    '/configs/duplicate',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'duplicateByConfig',
        response: { '2xx': DuplicatedByConfigResponse },
        body: Type.Object({ hash: Type.String() }),
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: affiliateId, email } = request.session.user
      const { hash } = request.body
      return await this.services.affiliationConfig.duplicateByConfig(
        affiliateId,
        email!,
        hash,
        request.log,
        request.headers.cookie!,
      )
    },
  )

  scope.post(
    '/configs/duplicate/seed',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'duplicateByConfigSeed',
        response: { '2xx': DuplicatedByConfigResponse },
        body: Type.Object({
          hash: Type.String(),
          affiliateId: Type.String(),
          email: Type.String(),
          firstName: Type.String(),
          lastName: Type.String(),
          status: AffiliationSchema.properties.status,
        }),
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { affiliateId, email, hash } = request.body
      return await this.services.affiliationConfig.duplicateByConfig(
        affiliateId,
        email,
        hash,
        request.log,
        undefined,
      )
    },
  )

  scope.put(
    '/configs/thumbnail/:id',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'uploadConfigThumbnail',
        response: { '2xx': UploadConfigThumbnailResponse },
        params: IdSchema,
        body: UploadConfigThumbnailBody,
      },
    },
    async function (request) {
      const { id: configId } = request.params
      const { id: ownerId } = request.session.user
      const { mimetype } = request.body

      return await this.services.affiliationConfig.uploadConfigThumbnail(
        ownerId,
        configId,
        mimetype,
        request.log,
      )
    },
  )

  scope.put(
    '/configs/thumbnail/:id/save-url',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'saveThumbnailUrl',
        response: { '2xx': Type.Boolean() },
        params: IdSchema,
        body: SaveThumbnailUrlBody,
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const { id: configId } = request.params
      const { finalUrl } = request.body
      return await this.services.affiliationConfig.saveThumbnailUrl(ownerId, configId, finalUrl)
    },
  )

  scope.get(
    '/configs/:id/pages',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'getPagesForSelection',
        response: { '2xx': GetPagesForSelectionResponse },
        params: IdSchema,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: projectId } = request.params
      const { id: ownerId } = request.session.user
      return await this.services.affiliationConfig.getPagesForSelection(ownerId, projectId)
    },
  )

  scope.get(
    '/configs/:id/funnels',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'getFunnelsForSelection',
        response: { '2xx': GetFunnelsForSelectionResponse },
        params: IdSchema,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: projectId } = request.params
      const { id: ownerId } = request.session.user
      return await this.services.affiliationConfig.getFunnelsForSelection(ownerId, projectId)
    },
  )

  scope.post(
    '/configs/:id/cloakers',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'getCloakersForSelection',
        response: { '2xx': GetCloakersForSelectionResponse },
        params: IdSchema,
        body: GetCloakersForSelectionBody,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: projectId } = request.params
      const { id: ownerId } = request.session.user
      const { pageIds = [] } = request.body
      return await this.services.affiliationConfig.getCloakersForSelection(
        ownerId,
        projectId,
        pageIds,
      )
    },
  )

  scope.get(
    '/configs/:id/flows',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'getFlowsForSelection',
        response: { '2xx': GetFlowsForSelectionResponse },
        params: IdSchema,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: projectId } = request.params
      const { id: ownerId } = request.session.user
      return await this.services.affiliationConfig.getFlowsForSelection(ownerId, projectId)
    },
  )

  scope.get(
    '/configs/:id/assets',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'getAssetsForSelection',
        response: { '2xx': GetAssetsForSelectionResponse },
        params: IdSchema,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: projectId } = request.params
      const { id: ownerId } = request.session.user
      return await this.services.affiliationConfig.getAssetsForSelection(ownerId, projectId)
    },
  )

  scope.get(
    '/configs/my-projects',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'getOwnerProjects',
        response: { '2xx': GetOwnerProjectsResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      return await this.services.affiliationConfig.getOwnerProjects(ownerId)
    },
  )

  scope.get(
    '/configs/affiliated-projects',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'getAffiliatedProjects',
        response: { '2xx': GetAffiliatedProjectsResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: affiliateId } = request.session.user
      return await this.services.affiliationConfig.getAffiliatedProjects(affiliateId)
    },
  )

  scope.delete(
    '/configs/:id',
    {
      schema: {
        tags: ['Configs'],
        operationId: 'deleteConfig',
        response: { '2xx': Type.Boolean() },
        params: IdSchema,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: projectId } = request.params
      const { id: ownerId } = request.session.user
      return await this.services.affiliationConfig.deleteConfig(ownerId, projectId)
    },
  )
})
