import { tp } from '@clickmax/api-utils'
import { PaginateOutputSchema, Uuid } from '@clickmax/models/base'
import { AssetFoldersSchema, AssetsSchema } from '@clickmax/models/editor'
import { Type } from '@sinclair/typebox'
import {
  AssetsWithAssociationSchema,
  CloneAssetsSchema,
  CreateAssetSchema,
  CreateFolderSchema,
  GetAssetNumbers,
  ListAssetsSchema,
  ListFoldersSchema,
  UpdateAssetSchema,
  UpdateFolderSchema,
} from './models.js'

export const AssetRoutes = tp(async (scope) => {
  scope.get(
    '/assets',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'listAssets',
        querystring: ListAssetsSchema,
        response: {
          '2xx': PaginateOutputSchema(AssetsWithAssociationSchema),
        },
      },
    },
    async (req) => {
      return scope.editorServices.asset.listAssets(req.query, req.session.user.id)
    },
  )

  scope.get(
    '/assets/:assetId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'getAssetById',
        params: Type.Object({ assetId: Uuid }),
        response: { '2xx': AssetsWithAssociationSchema },
      },
    },
    async (req) => {
      return scope.editorServices.asset.getAssetById(req.params.assetId, req.session.user.id)
    },
  )

  scope.post(
    '/assets',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'createAsset',
        body: CreateAssetSchema,
        response: {
          '2xx': AssetsSchema,
        },
      },
    },
    async (req) => {
      return scope.editorServices.asset.createAsset(req.body, req.session.user.id, req.log)
    },
  )
  scope.post(
    '/assets/duplicate',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'duplicateAsset',
        body: CloneAssetsSchema,
        response: { '2xx': Type.Array(AssetsSchema) },
      },
    },
    async (req) => {
      return scope.editorServices.asset.cloneAsset(req.body, req.session.user.id, req.log)
    },
  )

  scope.post(
    '/assets/duplicate/internal',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'duplicateAssetInternal',
        body: CloneAssetsSchema,
        response: { '2xx': Type.Array(AssetsSchema) },

        deprecated: true,
        description: 'Use duplicateAsset',
      },
    },
    async (req) => {
      return scope.editorServices.asset.cloneAsset(req.body, req.session.user.id, req.log)
    },
  )

  scope.put(
    '/assets/:assetId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'updateAsset',
        params: Type.Object({ assetId: Uuid }),
        body: UpdateAssetSchema,
        response: { '2xx': Type.Boolean() },
      },
    },
    async (req) => {
      return scope.editorServices.asset.updateAsset(
        req.params.assetId,
        req.body,
        req.session.user.id,
      )
    },
  )

  scope.delete(
    '/assets/:assetId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'deleteAsset',
        params: Type.Object({ assetId: Uuid }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async (req) => {
      return scope.editorServices.asset.deleteAsset(
        req.params.assetId,
        req.session.user.id,
        !!req.session.user.template,
      )
    },
  )

  scope.get(
    '/assets/upload',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'getAssetUploadUrl',
        querystring: Type.Object({ mimetype: Type.String() }),
        response: { '2xx': Type.Object({ signedUrl: Type.String(), finalUrl: Type.String() }) },
      },
    },
    async (req) => {
      return scope.editorServices.asset.upload(req.query.mimetype, req.session.user.id)
    },
  )

  scope.get(
    '/assets/project/:projectId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'getAssetsNumbers',
        params: Type.Object({ projectId: Uuid }),
        response: { '2xx': GetAssetNumbers },
      },
    },
    async (req) => {
      return scope.editorServices.asset.getAssetsNumbers(req.params.projectId, req.session.user.id)
    },
  )

  scope.get(
    '/asset-folders',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'listFolders',
        querystring: ListFoldersSchema,
        response: {
          '2xx': PaginateOutputSchema(
            Type.Pick(AssetFoldersSchema, ['id', 'userId', 'name', 'projectId', 'isGlobal']),
          ),
        },
      },
    },
    async (req) => {
      return scope.editorServices.asset.listFolders(req.query, req.session.user.id)
    },
  )

  scope.get(
    '/asset-folders/:folderId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'getFolderById',
        params: Type.Object({
          folderId: Uuid,
        }),
        response: {
          '2xx': Type.Pick(AssetFoldersSchema, ['id', 'userId', 'name', 'projectId', 'isGlobal']),
        },
      },
    },
    async (req) => {
      return scope.editorServices.asset.getFolderById(req.params.folderId, req.session.user.id)
    },
  )

  scope.post(
    '/asset-folders',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'createFolder',
        body: CreateFolderSchema,
        response: { '2xx': Type.Boolean() },
      },
    },
    async (req) => {
      return scope.editorServices.asset.createFolder(req.body, req.session.user.id)
    },
  )

  scope.put(
    '/asset-folders/:folderId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'updateFolder',
        params: Type.Object({
          folderId: Uuid,
        }),
        body: UpdateFolderSchema,
        response: { '2xx': Type.Boolean() },
      },
    },
    async (req) => {
      return scope.editorServices.asset.updateFolder(
        req.params.folderId,
        req.body,
        req.session.user.id,
      )
    },
  )

  scope.delete(
    '/asset-folders/:folderId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Asset'],
        operationId: 'deleteFolder',
        params: Type.Object({
          folderId: Uuid,
        }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async (req) => {
      return scope.editorServices.asset.deleteFolder(req.params.folderId, req.session.user.id)
    },
  )
})
