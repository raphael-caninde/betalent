import { tp } from '@clickmax/api-utils'
import { AiRoutes } from './ai/routes.js'
import { AssetRoutes } from './asset/routes.js'
import { AssetAssociationRoutes } from './asset-association/routes.js'
import { ContentVersionsRoutes } from './content-version/routes.js'
import { PageRoutes } from './pages/routes.js'
import { StyleGuideRoutes } from './style-guide/routes.js'
import { BlockTemplateRoutes } from './templates/routes.js'
import { UnsplashRoutes } from './unsplash/routes.js'

export const routesPlugin = tp(async (scope) => {
  scope.register(AiRoutes)
  scope.register(AssetAssociationRoutes)
  scope.register(AssetRoutes)
  scope.register(ContentVersionsRoutes)
  scope.register(PageRoutes)
  scope.register(StyleGuideRoutes)
  scope.register(BlockTemplateRoutes)
  scope.register(UnsplashRoutes)
})
