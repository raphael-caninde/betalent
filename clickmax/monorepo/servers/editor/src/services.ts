import { tp } from '@clickmax/api-utils'
import type { AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import type { EditorKyselyDb } from '@clickmax/models/editor'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { FastifyRedis } from '@fastify/redis'
import type { FastifyInstance } from 'fastify'
import { AiIntegrationService } from './ai/service.js'
import { AssetService } from './asset/service.js'
import { AssetAssociationService } from './asset-association/service.js'
import { ContentVersionService } from './content-version/service.js'
import { PageService } from './pages/service.js'
import { StyleGuideService } from './style-guide/service.js'
import { BlockTemplateService } from './templates/service.js'
import { UnsplashService } from './unsplash/service.js'

declare module 'fastify' {
  interface FastifyInstance {
    editorServices: {
      ai: AiIntegrationService
      asset: AssetService
      assetAssociation: AssetAssociationService
      styleGuide: StyleGuideService
      template: BlockTemplateService
      versions: ContentVersionService
      page: PageService
      unsplash: UnsplashService
    }
  }
}

export const servicePlugin = tp(async (scope) => {
  scope.decorate(
    'editorServices',
    createServices(
      scope.editorDb,
      scope.paymentsDb,
      scope.productsDb,
      scope.affiliatesDb,
      scope.s3,
      scope.queues,
      scope.redis,
    ),
  )
})

function createServices(
  editorDb?: EditorKyselyDb,
  paymentsDb?: PaymentsKyselyDb,
  productsDb?: ProductsKyselyDb,
  affiliatesDb?: AffiliatesKyselyDb,
  s3?: FastifyInstance['s3'],
  queues?: FastifyInstance['queues'],
  redis?: FastifyRedis,
): FastifyInstance['editorServices'] {
  return {
    asset: new AssetService(editorDb!, s3!),
    ai: new AiIntegrationService(),
    template: new BlockTemplateService(editorDb!, queues!, s3!),
    versions: new ContentVersionService(editorDb!),
    assetAssociation: new AssetAssociationService(editorDb!),
    page: new PageService(editorDb!, paymentsDb!, productsDb!, affiliatesDb!, s3!, queues!, redis!),
    styleGuide: new StyleGuideService(editorDb!, s3!),
    unsplash: new UnsplashService(),
  }
}
