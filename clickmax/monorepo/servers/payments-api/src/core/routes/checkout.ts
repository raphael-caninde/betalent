import { randomUUID } from 'node:crypto'
import { tp } from '@clickmax/api-utils'
import { IdSchema, Nullable, Uuid } from '@clickmax/models/base'
import {
  CheckExistingBuyerAndCardBody,
  CheckExistingBuyerAndCardResponse,
  CheckoutDebt,
  CheckoutDebtResponse,
  CheckoutOffer,
  CheckoutResponse,
  CreateCardRefusedEventBody,
  GetCheckoutDetailsResponse,
  GetCheckoutResponse,
  getGatewayProvider,
  TrackCheckoutLeadBody,
} from '@clickmax/payments-core'
import { httpErrors } from '@fastify/sensible'
import { FingerprintJsServerApiClient, Region } from '@fingerprintjs/fingerprintjs-pro-server-api'
import { Type } from '@sinclair/typebox'
import type { FastifyBaseLogger } from 'fastify'
import Stripe from 'stripe'
import { Env } from '../../util/environment.js'

export const CheckoutRoutes = tp(async (scope) => {
  scope.get(
    '/checkout/offer',
    {
      schema: {
        tags: ['Checkout'],
        operationId: 'getOfferCheckout',
        querystring: Type.Object({
          offer: Type.String(),
          pageId: Type.Optional(Type.String()),
          affiliateHash: Type.Optional(Type.String()),
        }),
        response: {
          '2xx': GetCheckoutResponse,
        },
      },
    },
    async function (request, reply) {
      const cmCookie = reply.setCmCookie()

      const [offer, oneClickBuyInfos] = await Promise.all([
        this.productsDb
          .selectFrom('Offers')
          .innerJoin('Products', 'Products.id', 'Offers.productId')
          .select([
            'Offers.id',
            'Offers.ownerId',
            'Offers.name',
            'Offers.description',
            'Offers.originalPrice',
            'Offers.newPrice',
            'Offers.isRecurrent',
            'Offers.status',
            'Offers.paymentMethods',
            'Offers.checkoutImages',
            'Offers.showTimer',
            'Offers.requiredAddress',
            'Offers.defaultInstallment',
            'Products.projectId',
          ])
          .where('Offers.hash', '=', request.query.offer)
          .where('Offers.externalUrl', 'is', null)
          .where('Offers.deletedAt', 'is', null)
          .executeTakeFirstOrThrow(),
        this.paymentsServices.buyer.getBuyerOneClickBuy(cmCookie),
      ])

      const seller = await this.paymentsDb
        .selectFrom('Sellers')
        .select(['id'])
        .where('id', '=', offer.ownerId)
        .where('Sellers.deletedAt', 'is', null)
        .executeTakeFirst()

      let configs: GetCheckoutResponse['configs']
      let orderBumps: GetCheckoutResponse['orderBumps'] = []
      let isAnyOfferPending = offer.status !== 'approved'
      let isOTO = false
      if (request.query.pageId) {
        const customCheckout = await this.paymentsServices.customCheckout.getCustomCheckout(
          request.query.pageId,
          offer.ownerId,
        )

        configs = customCheckout.configs

        if (
          configs?.orderBump.showOrderBump &&
          configs?.orderBump.ids.length &&
          configs?.orderBump.ids[0] !== ''
        ) {
          const offers = await this.productsDb
            .selectFrom('Offers')
            .select([
              'Offers.id',
              'Offers.name',
              'Offers.description',
              'Offers.originalPrice',
              'Offers.newPrice',
              'Offers.checkoutImages',
              'Offers.status',
            ])
            .where('Offers.id', 'in', configs?.orderBump.ids)
            .where('Offers.deletedAt', 'is', null)
            .execute()

          isAnyOfferPending =
            offers.some(({ status }) => status !== 'approved') || offer.status !== 'approved'

          if (!offer.paymentMethods.recurrence) {
            const installments =
              offer.paymentMethods.credit.active && offer.paymentMethods.credit.installments

            orderBumps = offers
              .filter(({ status }) => status === 'approved')
              .map((orderBump) => ({
                id: orderBump.id,
                name: orderBump.name,
                description: orderBump.description,
                originalPrice: orderBump.originalPrice,
                newPrice: orderBump.newPrice,
                thumbnailImage: this.s3.projects.getUrl([
                  offer.ownerId,
                  'offers',
                  orderBump.id,
                  'thumbnail',
                ]),
                installments: this.paymentsServices.checkout.getMonthlyInterest(
                  orderBump.newPrice || orderBump.originalPrice,
                  installments ? installments : undefined,
                ),
              }))
          }
        }

        const funnelStartOffersIds = await this.funnelsDb
          .selectFrom('Nodes')
          .innerJoin('Nodes as offerNodes', (join) =>
            join
              .onRef('offerNodes.funnelId', '=', 'Nodes.funnelId')
              .on('Nodes.pageId', '=', request.query.pageId!)
              .on('Nodes.isStartOffer', 'is not', true)
              .on('Nodes.isMainStartOffer', 'is not', true)
              .on('Nodes.deletedAt', 'is', null)
              .on('offerNodes.deletedAt', 'is', null)
              .on((eb) =>
                eb.or([
                  eb('offerNodes.isStartOffer', 'is', true),
                  eb('offerNodes.isMainStartOffer', 'is', true),
                ]),
              ),
          )
          .select(['offerNodes.offerId'])
          .execute()

        if (funnelStartOffersIds.length) {
          const funnelStartOffers = await this.productsDb
            .selectFrom('Offers')
            .select(['paymentMethods', 'externalUrl'])
            .where(
              'id',
              'in',
              funnelStartOffersIds!.map(({ offerId }) => offerId),
            )
            .where('deletedAt', 'is', null)
            .execute()

          const onlyCardOffers = funnelStartOffers.filter(({ paymentMethods, externalUrl }) => {
            return (
              externalUrl === null &&
              paymentMethods.pix.active === false &&
              paymentMethods.boleto.active === false &&
              paymentMethods.credit.active === true
            )
          })

          if (onlyCardOffers.length === funnelStartOffersIds.length) {
            isOTO = true
          }
        }
      }

      let oneClickBuy: GetCheckoutResponse['oneClickBuy']

      if (oneClickBuyInfos) {
        oneClickBuy = await this.paymentsServices.buyer.getBuyerAndCard(
          oneClickBuyInfos.buyerId,
          oneClickBuyInfos.cardId,
        )

        if (oneClickBuyInfos.leadId) {
          void this.dispatcher.dispatch(
            'checkout.page.access.v1',
            {
              buyerEmail: oneClickBuy.email,
              buyerId: oneClickBuyInfos.buyerId,
              buyerName: oneClickBuy.name,
              offerId: offer.id,
              ownerId: offer.ownerId,
              projectId: offer.projectId,
              leadId: oneClickBuyInfos.leadId,
            },
            {
              mode: 'realtime',
              logger: request.log,
            },
          )
        }
      }

      let isAffiliationSuspended = false
      if (request.query.affiliateHash) {
        const affiliation = await this.affiliatesDb
          .selectFrom('Affiliations')
          .select(['Affiliations.isSuspended as isAffiliationSuspended'])
          .where('Affiliations.hash', '=', request.query.affiliateHash)
          .executeTakeFirst()
        isAffiliationSuspended = affiliation ? affiliation.isAffiliationSuspended : true
      }

      return {
        configs,
        oneClickBuy,
        isRecurrent: offer.isRecurrent,
        isPreview: isAnyOfferPending,
        isSellerPending: !seller,
        isAnyOfferPending,
        name: offer.name,
        description: offer.description,
        orderBumps,
        methods: offer.paymentMethods.recurrence
          ? {
              ...offer.paymentMethods,
              credit: {
                active: offer.paymentMethods.credit.active, // Only true if recurrence is enabled
                installments: [
                  {
                    installment: 12,
                    value: offer.newPrice || offer.originalPrice,
                  },
                ],
              },
              boleto: offer.paymentMethods.boleto, // Only false if recurrence is enabled
              pix: offer.paymentMethods.pix, // Only false if recurrence is enabled
            }
          : {
              ...offer.paymentMethods,
              credit: {
                ...offer.paymentMethods.credit,
                installments: this.paymentsServices.checkout.getMonthlyInterest(
                  offer.newPrice || offer.originalPrice,
                  offer.paymentMethods.credit.active
                    ? offer.paymentMethods.credit.installments
                    : undefined,
                ),
              },
            },
        showTimer: offer.showTimer,
        requiredAddress: offer.requiredAddress,
        originalPrice: offer.originalPrice,
        newPrice: offer.newPrice,
        defaultInstallment: offer.defaultInstallment,
        thumbnailImage: this.s3.projects.getUrl([offer.ownerId, 'offers', offer.id, 'thumbnail']),
        sideImage: offer.checkoutImages.side.title
          ? this.s3.projects.getUrl([offer.ownerId, 'offers', offer.id, 'checkout', 'side'])
          : undefined,
        coverImage: offer.checkoutImages.cover.title
          ? this.s3.projects.getUrl([offer.ownerId, 'offers', offer.id, 'checkout', 'cover'])
          : undefined,
        isOTO,
        isAffiliationSuspended,
      }
    },
  )

  scope.post(
    '/checkout/offer',
    {
      schema: {
        tags: ['Checkout'],
        operationId: 'offerCheckout',
        body: CheckoutOffer,
        headers: Type.Object({
          'idempotency-key': Uuid,
        }),
        response: {
          '2xx': Type.Union([
            CheckoutResponse,
            Type.Object({ message: Type.String(), jobId: Uuid }),
          ]),
        },
      },
    },
    async function (request, reply) {
      let cmCookie = reply.setCmCookie()

      // if (['production', 'prerelease', 'staging'].includes(Env.CLICKMAX_ENV)) {
      //   await validateReCaptcha(request.body.recaptcha, request.log)
      // }

      await validateFingerprint(request.body.fingerprint, request.log)
      const oneClickBuyData = await this.paymentsServices.buyer.getBuyerOneClickBuy(cmCookie)

      // Initial validation
      if (!oneClickBuyData?.buyerId && !request.body.buyer) {
        return reply.badRequest('Missing buyer')
      }

      // if (request.body.buyer?.email && ['production', 'prerelease', 'staging'].includes(Env.CLICKMAX_ENV)) {
      //   try {
      //     const isValid = await validateEmail(request.body.buyer.email)

      //     if (!isValid) {
      //       return reply.badRequest('Invalid email')
      //     }
      //   } catch (error) {
      //     request.log.error(error, 'Checkout invalid email')
      //   }
      // }

      if (request.body.type === 'credit' && !oneClickBuyData?.cardId && !request.body.cards) {
        return reply.badRequest('Missing card')
      }

      // Get offer and order bumps
      const [offer, orderBumps] = await Promise.all([
        this.productsDb
          .selectFrom('Offers')
          .innerJoin('Products', 'Products.id', 'Offers.productId')
          .select([
            'Offers.id',
            'Offers.ownerId',
            'Offers.status',
            'Offers.paymentMethods',
            'Offers.isRecurrent',
            'Offers.originalPrice',
            'Offers.newPrice',
            'Offers.name',
            'Offers.description',
            'Offers.additionalInfo',
            'Offers.productId',
            'Offers.hash',
            'Offers.requiredAddress',
            'Offers.supportEmail',
            'Products.projectId',
            'Products.id as productId',
          ])
          .where('Offers.hash', '=', request.body.offer)
          .where('Offers.status', '=', 'approved')
          .where('Offers.deletedAt', 'is', null)
          .executeTakeFirstOrThrow(),
        request.body.orderBumpIds?.length
          ? this.productsDb
              .selectFrom('Offers')
              .select(['Offers.id', 'Offers.originalPrice', 'Offers.newPrice'])
              .where('Offers.id', 'in', request.body.orderBumpIds)
              .where('Offers.status', '=', 'approved')
              .where('Offers.deletedAt', 'is', null)
              .execute()
          : [],
      ])

      const oneClickBuyExternalIds = oneClickBuyData
        ? {
            ...(await this.paymentsServices.buyer.getBuyerAndCardExternalIds(
              oneClickBuyData.gatewayId,
              oneClickBuyData?.buyerId,
              oneClickBuyData?.cardId,
            )),
            ...oneClickBuyData,
          }
        : undefined

      const buyerEmail = (request.body.buyer?.email || oneClickBuyExternalIds?.buyerEmail)!
      const buyerName = (request.body.buyer?.name || oneClickBuyExternalIds?.buyerName)!
      const buyerPhone = (request.body.buyer?.telephone || oneClickBuyExternalIds?.buyerPhone)!
      const buyerDocument = (request.body.buyer?.document || oneClickBuyExternalIds?.buyerDocument)!
      const buyerAddress = (
        request.body.buyer?.address?.zipCode
          ? request.body.buyer.address
          : oneClickBuyExternalIds?.buyerAddress
      )!

      const lead = await this.paymentsServices.leads.getOrCreateLead(
        {
          visitorId: cmCookie,
          ownerId: offer.ownerId,
          projectId: offer.projectId,
          email: buyerEmail,
          fullName: buyerName,
          telephone: buyerPhone,
          document: buyerDocument,
          utmSource: request.body.utmSource,
          utmMedium: request.body.utmMedium,
          utmCampaign: request.body.utmCampaign,
          utmTerm: request.body.utmTerm,
          utmContent: request.body.utmContent,
          pageId: request.body.pageId,
          address: request.body.buyer?.address,
        },
        request.log,
      )
      const leadId = lead.id

      const jobId = randomUUID()

      const { id: offerId, ownerId, projectId } = offer

      const isPaymentsQueueEnabled = await request.server.redis.get(
        '{clickmax-payments}:checkout:workers:enabled',
      )

      void this.dispatcher.dispatch(
        'checkout.attempt.v1',
        {
          ...(oneClickBuyData?.buyerId && { buyerId: oneClickBuyData?.buyerId }),
          leadId,
          offerId,
          ownerId,
          projectId,
          ...(isPaymentsQueueEnabled && { jobId }),
        },
        {
          logger: request.log,
          mode: 'realtime',
        },
      )

      if (!isPaymentsQueueEnabled) {
        // Process checkout
        const processedCheckout = await this.paymentsServices.checkout.processCheckoutOffer(
          {
            checkoutOfferBody: {
              ...request.body,
              buyer: {
                email: buyerEmail,
                name: buyerName,
                telephone: buyerPhone,
                document: buyerDocument,
                address: buyerAddress,
              },
            },
            cmCookie,
            dispatcher: this.dispatcher,
            offer,
            oneClickBuyData,
            orderBumps,
            paymentsServices: this.paymentsServices,
            leadId,
          },
          request.log,
        )
        const { buyer, cardId, checkoutResponse, errors, gatewayId, isPaid, success } =
          processedCheckout

        // Actions if checkout is successful
        if (success) {
          cmCookie = reply.setCmCookie(true)
          this.paymentsServices.buyer.setBuyerOneClickBuy(
            cmCookie,
            gatewayId!,
            buyer.id!,
            cardId || oneClickBuyData?.cardId,
            leadId,
          )
          if (isPaid) {
            await this.paymentsServices.transaction.processTransactionPaid(
              offer.ownerId,
              checkoutResponse!.id,
              checkoutResponse!.type,
              {
                email: buyer.email,
                name: buyer.name,
                document: buyer.document,
                telephone: buyer.telephone,
                address: buyer.address,
              },
              offer.id,
              this.dispatcher,
              request.log,
            )
          }
        }

        // Error if checkout failed
        if (!success) {
          reply.code(400)
          throw this.httpErrors.badRequest(errors[0]!.message)
        }

        return checkoutResponse
      }

      await this.jobDispatcher.sendJob({
        jobId,
        type: 'checkout_offer',
        data: {
          checkoutOfferBody: {
            ...request.body,
            buyer: {
              email: buyerEmail,
              name: buyerName,
              telephone: buyerPhone,
              document: buyerDocument,
              address: buyerAddress,
            },
          },
          cmCookie,
          offer,
          oneClickBuyData,
          orderBumps,
          leadId,
        },
      })
      return { message: 'Checkout enqueued', jobId }
    },
  )

  scope.get(
    '/checkout/offer/status/:id',
    {
      schema: {
        tags: ['Checkout'],
        operationId: 'getCheckoutStatus',
        params: IdSchema,
        response: {
          '2xx': Type.Object({
            message: Type.String(),
            error: Type.Optional(Type.String()),
            result: Type.Optional(CheckoutResponse),
            position: Type.Optional(Type.Number()),
          }),
        },
      },
    },
    async function (request) {
      const jobId = request.params.id
      const redisKey = `{clickmax-payments}:checkout_offer:${jobId}`
      const checkoutResponse = await this.redis.hget(redisKey, 'result')

      if (!checkoutResponse) {
        const waitingJobs = await this.jobDispatcher.queues.checkout_offer.getWaiting()
        const position = waitingJobs.findIndex((job) => job.data.jobId === jobId) + 2
        return { message: 'Checkout is still processing', position }
      }

      let response:
        | { message: 'Checkout succeeded'; result: CheckoutResponse }
        | { message: 'Checkout failed'; error: string } = JSON.parse(checkoutResponse)

      const {
        checkoutOfferBody,
        offer: checkoutOffer,
        leadId,
      } = JSON.parse((await this.redis.hget(redisKey, 'data')) as string).data

      const { type, buyer: checkoutBuyer, cards } = checkoutOfferBody

      if (response.message === 'Checkout failed') {
        const exceededValueError = 'VALOR EXCEDIDO. CONTATE A CENTRAL DO SEU CARTÃO'

        if (response.error.includes(exceededValueError)) {
          response = { ...response, error: 'Limit exceeded' }
        }

        if (type === 'credit') {
          try {
            const buyer = await this.paymentsDb
              .selectFrom('Buyers')
              .select('Buyers.id')
              .where('Buyers.email', '=', checkoutBuyer.email)
              .executeTakeFirst()

            const offer = await this.productsDb
              .selectFrom('Offers')
              .innerJoin('Products', 'Products.id', 'Offers.productId')
              .select([
                'Offers.id',
                'Offers.ownerId',
                'Products.projectId',
                'Offers.name',
                'Offers.originalPrice',
                'Offers.newPrice',
                'Offers.type',
                'Offers.productId',
              ])
              .where('Offers.id', '=', checkoutOffer.id)
              .executeTakeFirstOrThrow()

            await this.paymentsServices.checkout.createCardRefusedEvent(
              {
                dispatcher: this.dispatcher,
                buyer: buyer ? { id: buyer.id } : undefined,
                lead: { id: leadId },
                offer,
                cardLastDigits: cards[Object.keys(cards)[0]!].lastDigits,
                buyerEmail: checkoutBuyer.email,
                buyerName: checkoutBuyer.name,
                buyerTelephone: checkoutBuyer.telephone,
                error: response.error,
              },
              request.log,
            )
          } catch (error: any) {
            error.checkoutOfferBody = checkoutOfferBody
            error.offer = checkoutOffer
            error.leadId = leadId
            request.log.error(error, 'Could not create card refused event')
          }
        }
      }

      return response
    },
  )

  scope.get(
    '/checkout/offer/:id',
    {
      schema: {
        tags: ['Checkout'],
        operationId: 'getCheckoutDetails',
        params: IdSchema,
        response: {
          '2xx': GetCheckoutDetailsResponse,
        },
      },
    },
    async function (request) {
      try {
        return await this.paymentsServices.transaction.getTransactionDetailsById(request.params.id)
      } catch {}

      try {
        return await this.paymentsServices.subscription.getSubscriptionDetailsById(
          request.params.id,
        )
      } catch {
        throw this.httpErrors.badRequest('Checkout details not found')
      }
    },
  )

  scope.post(
    '/checkout/offer/track',
    {
      schema: {
        tags: ['Checkout'],
        operationId: 'trackCheckoutLeads',
        response: {
          '2xx': Type.Object({ message: Type.String() }),
        },
        body: TrackCheckoutLeadBody,
      },
    },
    async function (request, reply) {
      const cmCookie = reply.setCmCookie()
      return await this.paymentsServices.checkout.getLeadCreatedEventData(
        cmCookie,
        request.body,
        this.dispatcher,
        request.log,
      )
    },
  )

  scope.post(
    '/checkout/stripe-create-checkout-session',
    {
      schema: {
        tags: ['Checkout'],
        operationId: 'createStripeCheckoutSession',
        response: {
          '2xx': Type.Object({ clientSecret: Nullable(Type.String()) }),
        },
      },
    },
    async (request) => {
      try {
        const stripe = new Stripe(Env.CLICKMAX_STRIPE_API_SECRET_KEY)

        const session = await stripe.checkout.sessions.create({
          ui_mode: 'embedded',
          line_items: [
            {
              price: Env.STRIPE_PRICE_ID_CLICKMAX_PERSONAL_UNLIMITED,
              quantity: 1,
            },
          ],
          mode: 'subscription',
          return_url: `${Env.VITE_PLATFORM_BASE_URL}/offer?session_id={CHECKOUT_SESSION_ID}`,
        })

        return { clientSecret: session.client_secret }
      } catch (error) {
        request.log.error(error, 'Error creating checkout session')
        throw httpErrors.badRequest('Error creating checkout session')
      }
    },
  )

  scope.get(
    '/checkout/stripe-session-status',
    {
      schema: {
        tags: ['Checkout'],
        operationId: 'getStatusStripeCheckoutSession',
        querystring: Type.Object({ sessionId: Type.String() }),
        response: {
          '2xx': Type.Object({
            status: Nullable(Type.String()),
            customerName: Nullable(Type.String()),
            customerEmail: Nullable(Type.String()),
          }),
        },
      },
    },
    async (request) => {
      try {
        const stripe = new Stripe(Env.CLICKMAX_STRIPE_API_SECRET_KEY)
        const session = await stripe.checkout.sessions.retrieve(request.query.sessionId)

        return {
          status: session.status,
          customerName: session.customer_details?.name || null,
          customerEmail: session.customer_details?.email || null,
        }
      } catch (error) {
        request.log.error(error, 'Error getting session status')
        throw httpErrors.badRequest('Error getting session status')
      }
    },
  )

  scope.get(
    '/checkout/qrcode/:id',
    {
      schema: {
        tags: ['Checkout'],
        operationId: 'getQrCodeImage',
        params: IdSchema,
      },
    },
    async function (request, reply) {
      reply.type('image/png')

      try {
        const { id: transactionId } = request.params
        const transaction = await this.paymentsDb
          .selectFrom('Transactions')
          .select('Transactions.id')
          .where('id', '=', transactionId)
          .executeTakeFirst()

        if (!transaction) {
          throw httpErrors.notFound('Transaction not found')
        }

        const qrCodeBase64 = await request.server.redis.get(
          `{clickmax-payments}:qrcode:${transactionId}`,
        )

        if (!qrCodeBase64) {
          const pixExpiredBase64 = await request.server.redis.get(
            '{clickmax-payments}:qrcode:pix_expired',
          )
          const formattedPixExpiredBase64 = pixExpiredBase64!.split(',')[1]
          const pixExpiredBuffer = Buffer.from(formattedPixExpiredBase64 as string, 'base64')
          return reply.send(pixExpiredBuffer)
        }

        const formattedQrCodeBase64 = qrCodeBase64.split(',')[1]
        const qrCodeBuffer = Buffer.from(formattedQrCodeBase64 as string, 'base64')
        return reply.send(qrCodeBuffer)
      } catch (error) {
        throw httpErrors.internalServerError(`Error fetching image: ${error}`)
      }
    },
  )

  scope.post(
    '/checkout/buyer/exists',
    {
      schema: {
        tags: ['Checkout'],
        operationId: 'checkExistingBuyerAndCard',
        body: CheckExistingBuyerAndCardBody,
        response: {
          '2xx': CheckExistingBuyerAndCardResponse,
        },
      },
    },
    async function (request, reply) {
      // if (['production', 'prerelease', 'staging'].includes(Env.CLICKMAX_ENV)) {
      //   await validateReCaptcha(request.body.recaptcha, request.log)
      // }

      await validateFingerprint(request.body.fingerprint, request.log)

      const cmCookie = reply.setCmCookie()

      const oneClickBuyData = await this.paymentsServices.buyer.getBuyerOneClickBuy(cmCookie)

      let email = request.body.email

      if (!email && oneClickBuyData) {
        email = (
          await this.paymentsDb
            .selectFrom('Buyers')
            .select('email')
            .where('id', '=', oneClickBuyData.buyerId)
            .executeTakeFirstOrThrow()
        ).email
      }

      const gateway = await this.paymentsServices.gateway.getGateway('iopay')

      const provider = await getGatewayProvider(gateway)

      return await this.paymentsServices.checkout.checkExistingBuyerAndCard(
        provider,
        email!,
        request.body.card,
      )
    },
  )

  scope.post(
    '/checkout/card-refused',
    {
      schema: {
        tags: ['Checkout'],
        operationId: 'createCardRefusedEvent',
        body: CreateCardRefusedEventBody,
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      const {
        buyerEmail,
        buyerName,
        buyerTelephone,
        offerHash,
        cardLastDigits,
        fingerprint,
        error,
      } = request.body

      // if (['production', 'prerelease', 'staging'].includes(Env.CLICKMAX_ENV)) {
      //   await validateReCaptcha(request.body.recaptcha, request.log)
      // }

      await validateFingerprint(fingerprint, request.log)

      const buyer = await this.paymentsDb
        .selectFrom('Buyers')
        .select(['Buyers.id'])
        .where('Buyers.email', '=', buyerEmail)
        .executeTakeFirst()

      const offer = await this.productsDb
        .selectFrom('Offers')
        .innerJoin('Products', 'Products.id', 'Offers.productId')
        .select([
          'Offers.id',
          'Offers.ownerId',
          'Products.projectId',
          'Offers.name',
          'Offers.originalPrice',
          'Offers.newPrice',
          'Offers.type',
          'Offers.productId',
        ])
        .where('Offers.hash', '=', offerHash)
        .executeTakeFirstOrThrow()

      const lead = await this.paymentsServices.leads.getOrCreateLead(
        {
          ownerId: offer.ownerId,
          buyerId: buyer?.id,
          email: buyerEmail,
          fullName: buyerName,
          telephone: buyerTelephone,
        },
        request.log,
      )

      await this.paymentsServices.checkout.createCardRefusedEvent(
        {
          dispatcher: this.dispatcher,
          buyer,
          lead,
          offer,
          cardLastDigits,
          buyerEmail,
          buyerName,
          buyerTelephone,
          error,
        },
        request.log,
      )

      return true
    },
  )

  scope.post(
    '/checkout/debt',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Transaction'],
        operationId: 'payDebt',
        body: CheckoutDebt,
        response: { '2xx': CheckoutDebtResponse },
      },
    },
    async function (request, reply) {
      const processedCheckout = await this.paymentsServices.checkout.processCheckoutDebt(
        {
          checkoutOfferBody: request.body,
          transactionsIds: request.body.transactionsIds,
          paymentsServices: this.paymentsServices,
          ownerId: request.session.user.id,
          dispatcher: this.dispatcher,
        },
        request.log,
      )
      const { checkoutResponse, errors, success } = processedCheckout

      if (!success) {
        reply.code(400)
        throw this.httpErrors.badRequest(errors[0]!.message)
      }

      return checkoutResponse
    },
  )
})

// export async function validateEmail(email: string) {
//   const response = await fetch(
//     `https://api.zerobounce.net/v2/validate?api_key=${
//       Env.CLICKMAX_ZERO_BOUNCE_API_KEY
//     }&email=${encodeURIComponent(email)}&ip_address=`,
//   )

//   if (!response.ok) {
//     let textError = ''

//     try {
//       textError = await response.text()
//     } catch (error) {}

//     throw new Error(`Response: ${response.status}, ${textError}`)
//   }

//   const json = (await response.json()) as {
//     status: 'valid' | 'invalid' | 'catch-all' | 'unknown' | 'spamtrap' | 'abuse' | 'do_not_mail'
//     sub_status:
//       | 'alternate'
//       | 'antispam_system'
//       | 'greylisted'
//       | 'mail_server_temporary_error'
//       | 'forcible_disconnect'
//       | 'mail_server_did_not_respond'
//       | 'timeout_exceeded'
//       | 'failed_smtp_connection'
//       | 'mailbox_quota_exceeded'
//       | 'exception_occurred'
//       | 'possible_trap'
//       | 'role_based'
//       | 'global_suppression'
//       | 'mailbox_not_found'
//       | 'no_dns_entries'
//       | 'failed_syntax_check'
//       | 'possible_typo'
//       | 'unroutable_ip_address'
//       | 'leading_period_removed'
//       | 'does_not_accept_mail'
//       | 'alias_address'
//       | 'role_based_catch_all'
//       | 'disposable'
//       | 'toxic'
//   }

//   if (json.status === 'valid') {
//     return true
//   }

//   if (json.status === 'unknown' && json.sub_status === 'greylisted') {
//     return true
//   }

//   return false
// }

export async function validateReCaptcha(
  recaptcha: string,
  logger: FastifyBaseLogger,
): Promise<void> {
  if (Env.CLICKMAX_RECAPTCHA_ENABLED === false) {
    return
  }

  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `secret=${Env.CLICKMAX_RECAPTCHA_SECRET}&response=${recaptcha}`,
  })

  if (!response.ok) {
    throw httpErrors.badRequest('Invalid recaptcha')
  }

  try {
    const json = (await response.json()) as {
      success: boolean
      challenge_ts: string
      hostname: string
      score: number
      action: string
    }

    // Score do recaptcha que indica a possibilidade de ser um humano.
    // O valor 0.9 é o mais alto possível.
    // O valor 0.7 indica que pode ser humano (pode haver falso positivo).
    // https://cloud.google.com/recaptcha/docs/interpret-assessment-website?hl=pt-br
    if (
      !json.success ||
      !json.hostname.includes('payments.clickmax') ||
      json.action !== 'checkout' ||
      json.score < Env.CLICKMAX_RECAPTCHA_SCORE
    ) {
      logger.error(json, 'Recaptcha')
      throw httpErrors.badRequest('Invalid recaptcha')
    }
  } catch (error) {
    logger.error(error, 'Recaptcha')
    throw httpErrors.badRequest('Invalid recaptcha')
  }
}

export async function validateFingerprint(
  fingerprint: string,
  logger: FastifyBaseLogger,
): Promise<void> {
  if (Env.CLICKMAX_FINGERPRINT_ENABLED === false) {
    return
  }

  try {
    const client = new FingerprintJsServerApiClient({
      apiKey: Env.CLICKMAX_FINGERPRINT_SECRET_KEY,
      region: Region.Global,
    })

    const response = await client.getEvent(fingerprint)

    logger.info(response, 'Fingerprint validation response')

    const isBot = response.products.botd?.data?.bot.result || 'notDetected'

    if (isBot === 'notDetected') {
      return
    }

    throw httpErrors.badRequest('Bot detected')
  } catch (error: any) {
    error.fingerprint = fingerprint
    logger.error(error, 'Fingerprint validation error')
    throw httpErrors.badRequest('Fingerprint validation failed')
  }
}
