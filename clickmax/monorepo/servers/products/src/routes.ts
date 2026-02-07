import { tp } from '@clickmax/api-utils'
import { CheckoutRoutes } from './checkout/routes.js'
import { CoproductionRoutes } from './coproductions/routes.js'
import { DeliverableRoutes } from './deliverables/routes.js'
import { MembershipRoutes } from './membership/routes.js'
import { OfferRoutes } from './offers/routes.js'
import { ProductRoutes } from './products/routes.js'
import { UploadRoutes } from './uploads/routes.js'

export const routesPlugin = tp(async (app) => {
  await app
    .register(CheckoutRoutes)
    .register(CoproductionRoutes)
    .register(DeliverableRoutes)
    .register(MembershipRoutes)
    .register(OfferRoutes)
    .register(ProductRoutes)
    .register(UploadRoutes)
})
