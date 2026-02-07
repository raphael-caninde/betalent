import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { FastifyBaseLogger } from 'fastify'
import type { ProductsDispatcher } from '../events/index.js'
import { definedInProd } from '../util/assert.js'
import { Env } from '../util/environment.js'

export class EmailService {
  constructor(
    private db: ClickmaxKyselyDb,
    private dispatcher = definedInProd<ProductsDispatcher>('dispatcher'),
  ) {}

  async sendProductReviewEmail(
    ownerId: string,
    productName: string,
    logger: FastifyBaseLogger | null,
  ) {
    const owner = await this.db
      .selectFrom('api.Users')
      .select(['firstName', 'email'])
      .where('id', '=', ownerId)
      .executeTakeFirstOrThrow()

    void this.dispatcher?.dispatch(
      'hermes.send.template.email.v1',
      {
        to: owner.email,
        template: {
          alias: 'cm-product-under-review-template',
          model: {
            name: owner.firstName,
            productName,
            email: owner.email,
            firstTwoLettersProductName: productName.slice(0, 2),
            helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
            termsAndPolicies: Env.CLICKMAX_TERMS_AND_POLICIES,
          },
        },
      },
      { logger, mode: 'realtime' },
    )
  }

  async sendVerificationOfferSupportEmail(
    email: string,
    token: string,
    logger: FastifyBaseLogger | null,
  ) {
    if (Env.CLICKMAX_ENV === 'test') {
      return
    }

    void this.dispatcher?.dispatch(
      'hermes.send.template.email.v1',
      {
        to: email,
        template: {
          alias: 'cm-validation-email-support-offer',
          model: {
            token,
            email,
          },
        },
      },
      { logger, mode: 'realtime' },
    )
  }
}
