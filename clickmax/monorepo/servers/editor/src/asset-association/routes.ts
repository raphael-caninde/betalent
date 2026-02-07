import { tp } from '@clickmax/api-utils'
import { Uuid } from '@clickmax/models/base'
import { AssetsAssociationsSchema } from '@clickmax/models/editor'
import { Type } from '@sinclair/typebox'
import {
  CreateAssociationWitchAffiliateSchema,
  CreateAssociationWitchProductSchema,
  CreateAssociationWitchprojectSchema,
} from './models.js'

export const AssetAssociationRoutes = tp(async (scope) => {
  scope.post(
    '/assets-associations/project',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset Associations'],
        operationId: 'createProjectAssetAssociation',
        body: CreateAssociationWitchprojectSchema,
        response: {
          '2xx': AssetsAssociationsSchema,
        },
      },
    },
    async (req) =>
      await scope.editorServices.assetAssociation.createAssociation(req.body, req.session.user.id),
  )

  scope.delete(
    '/assets-associations/project/:assetId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset Associations'],
        operationId: 'removeProjectAssetAssociation',
        body: Type.Object({
          projectId: Uuid,
        }),
        params: Type.Object({
          assetId: Uuid,
        }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async (req) =>
      await scope.editorServices.assetAssociation.removeAssociation(
        req.params.assetId,
        req.body,
        req.session.user.id,
      ),
  )

  scope.post(
    '/assets-associations/product',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset Associations'],
        operationId: 'createProductAssetAssociation',
        body: CreateAssociationWitchProductSchema,
        response: {
          '2xx': AssetsAssociationsSchema,
        },
      },
    },
    async (req) =>
      await scope.editorServices.assetAssociation.createAssociation(req.body, req.session.user.id),
  )

  scope.delete(
    '/assets-associations/product/:assetId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset Associations'],
        operationId: 'removeProductAssetAssociation',
        body: Type.Object({
          productId: Uuid,
        }),
        params: Type.Object({
          assetId: Uuid,
        }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async (req) =>
      await scope.editorServices.assetAssociation.removeAssociation(
        req.params.assetId,
        req.body,
        req.session.user.id,
      ),
  )

  scope.post(
    '/assets-associations/affiliate',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset Associations'],
        operationId: 'createAffiliateAssetAssociation',
        body: CreateAssociationWitchAffiliateSchema,
        response: {
          '2xx': AssetsAssociationsSchema,
        },
      },
    },
    async (req) =>
      await scope.editorServices.assetAssociation.createAssociation(req.body, req.session.user.id),
  )

  scope.delete(
    '/assets-associations/affiliate/:assetId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset Associations'],
        operationId: 'removeAffiliateAssetAssociation',
        body: Type.Object({
          affiliateId: Uuid,
        }),
        params: Type.Object({
          assetId: Uuid,
        }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async (req) =>
      await scope.editorServices.assetAssociation.removeAssociation(
        req.params.assetId,
        req.body,
        req.session.user.id,
      ),
  )
})
