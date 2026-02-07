import type { ApiKyselyDb } from '@clickmax/models/api'
import type { Offers, OffersSupportEmail, ProductsKyselyDb } from '@clickmax/models/products'
import type { StorageS3 } from '@clickmax/storage'
import { httpErrors } from '@fastify/sensible'
import type { FastifyBaseLogger } from 'fastify'
import type { Selectable } from 'kysely'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import { nanoid } from 'nanoid'
import type { CoproductionService } from '../coproductions/services.js'
import type { DeliverableService } from '../deliverables/services.js'
import type { EmailService } from '../email/services.js'
import type { ProductService } from '../products/services.js'
import { Env } from '../util/environment.js'
import { generateOtpCode } from '../util/generate-token-code.js'
import type { CreateOffer, GetOfferRules, UpdateCheckoutImages, UpdateOffer } from './models.js'

interface DefaultParams {
  id: string
  ownerId: string
}

export class OfferService {
  productService!: ProductService

  constructor(
    private db: ProductsKyselyDb,
    private apiDb: ApiKyselyDb,
    private s3: StorageS3,
    private deliverable: DeliverableService,
    private coproduction: CoproductionService,
    private email: EmailService,
  ) {}

  incompleteReason(offer: GetOfferRules) {
    const reasons: string[] = []

    if (!offer.description) {
      reasons.push('description')
    }

    if (!offer.externalUrl) {
      if (!offer.supportEmail) {
        reasons.push('supportEmail')
      }

      if (
        ['community', 'course'].includes(offer.type) &&
        !offer.deliverables.find((d) => d.category === 'membership')
      ) {
        reasons.push('membershipData')
      }

      if (
        ['ebook', 'physical', 'other', 'software', 'mentorship'].includes(offer.type) &&
        !offer.deliverables.length
      ) {
        reasons.push('deliverables')
      }
    }

    return reasons
  }

  async getOffers({ ownerId, productId }: { ownerId: string; productId: string }) {
    const offers = await this.db
      .selectFrom('Offers')
      .select(({ eb }) => [
        'Offers.id',
        'Offers.name',
        'Offers.isMain',
        'Offers.externalUrl',
        'Offers.currency',
        'Offers.hash',
        'Offers.type',
        'Offers.originalPrice',
        'Offers.newPrice',
        'Offers.status',
        'Offers.description',
        'Offers.supportEmail',
        jsonArrayFrom(
          eb
            .selectFrom('OfferDeliverables')
            .innerJoin('Deliverables', 'Deliverables.id', 'OfferDeliverables.deliverablesId')
            .select([
              'Deliverables.id',
              'Deliverables.category',
              'Deliverables.url',
              'Deliverables.title',
              'Deliverables.description',
              'Deliverables.type',
              'Deliverables.size',
              'Deliverables.links',
              'Deliverables.event',
              'Deliverables.email',
              'Deliverables.membership',
              'Deliverables.createdAt',
            ])
            .whereRef('OfferDeliverables.offerId', '=', eb.ref('Offers.id')),
        ).as('deliverables'),
      ])
      .where('Offers.productId', '=', productId)
      .where('Offers.ownerId', '=', ownerId)
      .where('Offers.deletedAt', 'is', null)
      .orderBy('Offers.createdAt', 'asc')
      .execute()

    return offers.map((offer) => {
      const membershipDeliverable = offer.deliverables.find((d) => d.category === 'membership')
      return {
        ...offer,
        incompleteReason: this.incompleteReason({
          type: offer.type,
          description: offer.description,
          supportEmail: offer.supportEmail,
          externalUrl: offer.externalUrl,
          deliverables: offer.deliverables,
        }),
        membershipData: {
          ...membershipDeliverable?.membership,
          url: membershipDeliverable?.url,
        },
        thumbnail: this.s3.projects.getUrl([ownerId, 'offers', offer.id, 'thumbnail']),
        internalUrl: offer.externalUrl ? undefined : `${Env.VITE_PAYMENTS_BASE_URL}/${offer.hash}`,
      }
    })
  }

  async createOffer({ paymentConfig, ...dto }: CreateOffer & { ownerId: string }) {
    const user = await this.apiDb
      .selectFrom('Users')
      .selectAll()
      .where('id', '=', dto.ownerId)
      .executeTakeFirstOrThrow()

    const status =
      this.incompleteReason({
        type: dto.type || 'other',
        description: dto.description,
        supportEmail: user.email,
        externalUrl: dto.externalUrl,
        deliverables: [],
      }).length < 1
        ? 'approved'
        : 'incomplete'

    const offer = await this.db
      .insertInto('Offers')
      .values({
        ...dto,
        status: dto.ownerId === Env.CLICKMAX_OWNER_ID ? 'approved' : status,
        type: dto.type || 'other',
        description: dto.description,
        language: dto.language || 'pt',
        country: dto.country || 'BR',
        limitToRefund: dto.limitToRefund || 7,
        supportEmail: user.email,
        hash: nanoid(10),
        paymentMethods: paymentConfig || undefined,
        isRecurrent: !!paymentConfig?.recurrence || false,
        requiredAddress: dto.requiredAddress,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    return offer
  }

  async getOffer({ id, ownerId }: DefaultParams) {
    const [offer, deliverables, coproductions] = await Promise.all([
      this.db
        .selectFrom('Offers')
        .innerJoin('Products', 'Offers.productId', 'Products.id')
        .select(({ eb }) => [
          'Offers.id',
          'Offers.name',
          'Offers.isMain',
          'Offers.hash',
          'Offers.status',
          'Offers.externalUrl',
          'Offers.currency',
          'Offers.type',
          'Offers.originalPrice',
          'Offers.newPrice',
          'Offers.country',
          'Offers.description',
          'Offers.language',
          'Offers.limitToRefund',
          'Offers.supportEmail',
          'Offers.showTimer',
          'Offers.checkoutImages',
          'Offers.paymentMethods as paymentConfig',
          'Offers.moderatedAt',
          'Products.type as productType',
          'Products.id as productId',
          'Offers.requiredAddress',
          'Offers.defaultInstallment',
          'Offers.offerSupportEmailId',
          'Offers.salesCount',
          jsonArrayFrom(
            eb
              .selectFrom('OfferDeliverables')
              .innerJoin('Deliverables', 'Deliverables.id', 'OfferDeliverables.deliverablesId')
              .select([
                'Deliverables.id',
                'Deliverables.category',
                'Deliverables.url',
                'Deliverables.title',
                'Deliverables.description',
                'Deliverables.type',
                'Deliverables.size',
                'Deliverables.links',
                'Deliverables.event',
                'Deliverables.email',
                'Deliverables.membership',
                'Deliverables.createdAt',
              ])
              .whereRef('OfferDeliverables.offerId', '=', eb.ref('Offers.id'))
              .orderBy('Deliverables.title', 'asc'),
          ).as('deliverables'),
        ])
        .where('Offers.id', '=', id)
        .where('Offers.ownerId', '=', ownerId)
        .where('Offers.deletedAt', 'is', null)
        .executeTakeFirstOrThrow(),
      this.deliverable.getDeliverables(ownerId, id),
      this.coproduction.getCoproductions(id),
    ])

    const membershipDeliverable = offer.deliverables.find((d) => d.category === 'membership')

    return {
      ...offer,
      thumbnail: this.s3.projects.getUrl([ownerId, 'offers', offer.id, 'thumbnail']),
      incompleteReason: this.incompleteReason({
        type: offer.type,
        description: offer.description,
        supportEmail: offer.supportEmail,
        externalUrl: offer.externalUrl,
        deliverables: offer.deliverables,
      }),
      membershipData: membershipDeliverable
        ? {
            ...membershipDeliverable.membership,
            url: membershipDeliverable.url,
          }
        : undefined,
      deliverables,
      coproductions,
    }
  }

  async updateOffer(
    { id, ownerId }: DefaultParams,
    {
      paymentConfig,
      productType,
      coproductions,
      affiliations,
      defaultCommission,
      ...dto
    }: UpdateOffer,
    logger: FastifyBaseLogger | null,
  ) {
    const user = await this.apiDb
      .selectFrom('Users')
      .selectAll()
      .where('id', '=', ownerId)
      .executeTakeFirstOrThrow()

    await this.coproduction.syncManyCoproduction(coproductions || [], id)

    const dbCurrentOffer = await this.getOffer({
      id,
      ownerId,
    })

    const currentOffer = { ...dbCurrentOffer, ...dto }

    if (currentOffer.status === 'blocked') {
      throw httpErrors.forbidden('Offer is blocked')
    }

    const status = this.getOfferStatus(currentOffer)

    let offerSupportEmail: Selectable<OffersSupportEmail> | undefined
    if (dto.offerSupportEmailId) {
      offerSupportEmail = await this.db
        .selectFrom('OffersSupportEmail')
        .where('ownerId', '=', ownerId)
        .where('id', '=', dto.offerSupportEmailId)
        .selectAll()
        .executeTakeFirstOrThrow()

      if (!offerSupportEmail.verifiedAt) {
        await this.email.sendVerificationOfferSupportEmail(
          offerSupportEmail.email,
          offerSupportEmail.token!,
          logger,
        )

        throw httpErrors.badRequest('Support email not verified')
      }
    }

    /**
     * Se o offerSupportEmailId for null, fallback para o email do usuário.
     * Se o offerSupportEmailId for diferente de null, usa o email do offerSupportEmail.
     */
    let supportEmail = dto.offerSupportEmailId === null ? user.email : offerSupportEmail?.email
    if (!supportEmail) {
      supportEmail = user.email
    }

    const offer = await this.db
      .updateTable('Offers')
      .set({
        ...dto,
        externalUrl: productType === 'external' ? dto.externalUrl : null,
        paymentMethods: paymentConfig || undefined,
        updatedAt: new Date(),
        status: ownerId === Env.CLICKMAX_OWNER_ID ? 'approved' : status,
        defaultCommission: defaultCommission || null,
        isRecurrent: !!paymentConfig?.recurrence || false,
        requiredAddress: dto.requiredAddress,
        supportEmail,
        offerSupportEmailId: offerSupportEmail?.id || null,
      })
      .where('id', '=', id)
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()

    if (currentOffer.status !== 'pending' && status === 'pending' && currentOffer.salesCount > 0) {
      await this.email.sendProductReviewEmail(ownerId, offer.name, logger)
    }

    const product = await this.productService.updateProduct({
      productType,
      ownerId,
      id: offer.productId,
      name: offer.isMain ? offer.name : undefined,
    })

    return { ...offer, productType: product }
  }

  async deleteOffer({ id, ownerId }: DefaultParams) {
    const offer = await this.db
      .updateTable('Offers')
      .set({
        updatedAt: new Date(),
        deletedAt: new Date(),
      })
      .where('id', '=', id)
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()

    return offer
  }

  async deleteMultipleOffers({ ownerId, offerIds }: { ownerId: string; offerIds: string[] }) {
    const offers = await this.db
      .updateTable('Offers')
      .set({
        updatedAt: new Date(),
        deletedAt: new Date(),
      })
      .where('id', 'in', offerIds)
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .returning('id')
      .execute()

    return offers
  }

  async updateOfferCheckoutImages({ id, ownerId }: DefaultParams, dto: UpdateCheckoutImages) {
    const currentOffer = await this.db
      .selectFrom('Offers')
      .select(['status', 'moderatedAt', 'salesCount'])
      .where('id', '=', id)
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    const status =
      currentOffer.moderatedAt && currentOffer.salesCount > 0 ? 'pending' : currentOffer.status

    const offer = await this.db
      .updateTable('Offers')
      .set({
        checkoutImages: dto,
        updatedAt: new Date(),
        status: ownerId === Env.CLICKMAX_OWNER_ID ? 'approved' : status,
      })
      .where('id', '=', id)
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()

    return offer
  }

  async archiveOffer({ id, ownerId }: DefaultParams) {
    const updatedOffer = await this.db
      .updateTable('Offers')
      .set({
        status: 'archived',
        updatedAt: new Date(),
      })
      .where('Offers.id', '=', id)
      .where('Offers.ownerId', '=', ownerId)
      .returningAll()
      .executeTakeFirstOrThrow()

    return updatedOffer
  }

  async unarchiveOffer({ id, ownerId }: DefaultParams) {
    const offer = await this.db
      .selectFrom('Offers')
      .select(({ eb }) => [
        'Offers.type',
        'Offers.description',
        'Offers.externalUrl',
        'Offers.supportEmail',
        'Offers.status',
        'Offers.moderatedAt',
        jsonArrayFrom(
          eb
            .selectFrom('OfferDeliverables')
            .innerJoin('Deliverables', 'Deliverables.id', 'OfferDeliverables.deliverablesId')
            .select([
              'Deliverables.id',
              'Deliverables.category',
              'Deliverables.url',
              'Deliverables.title',
              'Deliverables.description',
              'Deliverables.type',
              'Deliverables.size',
              'Deliverables.links',
              'Deliverables.event',
              'Deliverables.email',
              'Deliverables.membership',
              'Deliverables.createdAt',
            ])
            .whereRef('OfferDeliverables.offerId', '=', eb.ref('Offers.id')),
        ).as('deliverables'),
      ])
      .where('Offers.id', '=', id)
      .where('Offers.ownerId', '=', ownerId)
      .where('Offers.deletedAt', 'is', null)
      .orderBy('Offers.createdAt', 'asc')
      .executeTakeFirstOrThrow()

    const status = this.getOfferStatus(offer)

    const updatedOffer = await this.db
      .updateTable('Offers')
      .set({
        status: ownerId === Env.CLICKMAX_OWNER_ID ? 'approved' : status,
        updatedAt: new Date(),
      })
      .where('Offers.id', '=', id)
      .where('Offers.ownerId', '=', ownerId)
      .returningAll()
      .executeTakeFirstOrThrow()

    return updatedOffer
  }

  private getOfferStatus(
    offer: GetOfferRules & {
      moderatedAt: Date | null
      status: Selectable<Offers>['status']
    },
  ) {
    const incompleteReasons = this.incompleteReason({
      type: offer.type,
      description: offer.description,
      supportEmail: offer.supportEmail,
      externalUrl: offer.externalUrl,
      deliverables: offer.deliverables,
    })

    if (incompleteReasons.length > 0) {
      return 'incomplete'
    }

    if (offer.moderatedAt) {
      return 'pending'
    }

    return offer.status === 'incomplete' ? 'approved' : offer.status
  }

  public listSupportEmails(ownerId: string) {
    return this.db
      .selectFrom('OffersSupportEmail')
      .where('ownerId', '=', ownerId)
      .select(['id', 'email', 'verifiedAt', 'ownerId'])
      .execute()
  }

  public async validateSupportEmail(ownerId: string, token: string) {
    await this.db
      .updateTable('OffersSupportEmail')
      .set({ verifiedAt: new Date(), token: null })
      .where('ownerId', '=', ownerId)
      .where('token', '=', token)
      .returningAll()
      .executeTakeFirstOrThrow()

    return true
  }

  public async createSupportEmail(
    ownerId: string,
    email: string,
    logger: FastifyBaseLogger | null,
  ) {
    await this.db.transaction().execute(async (tx) => {
      const offerSupportEmail = await tx
        .insertInto('OffersSupportEmail')
        .values({ email, ownerId, token: generateOtpCode() })
        .returningAll()
        .executeTakeFirstOrThrow()

      await this.email.sendVerificationOfferSupportEmail(
        offerSupportEmail.email,
        offerSupportEmail.token!,
        logger,
      )
    })
  }

  public async resendSupportEmailValidation(
    ownerId: string,
    offerSupportEmailId: string,
    logger: FastifyBaseLogger | null,
  ) {
    const offerSupportEmail = await this.db
      .selectFrom('OffersSupportEmail')
      .where('id', '=', offerSupportEmailId)
      .where('token', 'is not', null)
      .where('verifiedAt', 'is', null)
      .where('ownerId', '=', ownerId)
      .selectAll()
      .executeTakeFirstOrThrow()

    await this.email.sendVerificationOfferSupportEmail(
      offerSupportEmail.email,
      offerSupportEmail.token!,
      logger,
    )

    return true
  }
}
