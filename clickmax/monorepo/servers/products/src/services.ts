import { tp } from '@clickmax/api-utils'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { StorageS3 } from '@clickmax/storage'
import type { FastifyInstance } from 'fastify'
import { CoproductionService } from './coproductions/services.js'
import { DeliverableService } from './deliverables/services.js'
import { EmailService } from './email/services.js'
import type { ProductsDispatcher } from './events/index.js'
import { MembershipService } from './membership/services.js'
import { OfferService } from './offers/services.js'
import { ProductService } from './products/services.js'
import { definedInProd } from './util/assert.js'

declare module 'fastify' {
  interface FastifyInstance {
    services: {
      coproduction: CoproductionService
      deliverable: DeliverableService
      email: EmailService
      membership: MembershipService
      offer: OfferService
      product: ProductService
    }
  }
}

export const servicePlugin = tp(async (scope) => {
  scope.decorate(
    'services',
    createServices(
      scope.clickmaxDb,
      scope.productsDb,
      scope.apiDb,
      scope.paymentsDb,
      scope.dispatcher,
      scope.s3,
    ),
  )
})

export function createServices(
  db: ClickmaxKyselyDb,
  productDb: ProductsKyselyDb,
  apiDb?: ApiKyselyDb,
  paymentsDb?: PaymentsKyselyDb,
  dispatcher = definedInProd<ProductsDispatcher>('dispatcher'),
  s3?: StorageS3,
): FastifyInstance['services'] {
  const coproductionService = new CoproductionService(productDb, apiDb!, paymentsDb!)
  const deliverableService = new DeliverableService(productDb)
  const emailsService = new EmailService(db, dispatcher)
  const offerService = new OfferService(
    productDb,
    apiDb!,
    s3!,
    deliverableService,
    coproductionService,
    emailsService,
  )
  const productService = new ProductService(productDb, offerService, s3!, dispatcher)
  const membershipService = new MembershipService(productDb, emailsService)

  offerService.productService = productService

  return {
    coproduction: coproductionService,
    deliverable: deliverableService,
    email: emailsService,
    membership: membershipService,
    offer: offerService,
    product: productService,
  }
}
