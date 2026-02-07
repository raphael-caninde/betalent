import type { ApiKyselyDb } from '@clickmax/models/api'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import { httpErrors } from '@fastify/sensible'
import { addMinutes, format, formatDate } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'
import type { FastifyBaseLogger, FastifyInstance } from 'fastify'
import type { Redis } from 'ioredis'
import { sql } from 'kysely'
import { t } from 'try'
import type { OneClickBuyPayload } from '../buyers/models.js'
import type { BuyerService } from '../buyers/services.js'
import type { createDispatcher, PaymentsEventDispatcher } from '../events/dispatcher.js'
import type { GatewayProvider } from '../gateways/providers/base.js'
import { getGatewayProvider } from '../gateways/providers/factory.js'
import type { CoreServices } from '../services.js'
import type { UsersService } from '../users/services.js'
import { Env } from '../util/environment.js'
import { formatAddress } from '../util/formatAddress.js'
import { generatePixQRCode } from '../util/generatePixQRCode.js'
import { getCheckoutValues } from '../util/getCheckoutValues.js'
import type {
  CheckExistingBuyerAndCardBody,
  CheckoutDebt,
  CheckoutDebtResponse,
  CheckoutOffer,
  CheckoutOfferBody,
  CheckoutResponse,
  TrackCheckoutLeadBody,
} from './models.js'

export class CheckoutService {
  constructor(
    private queues: FastifyInstance['queues'],
    private productsDb: ProductsKyselyDb,
    private db: PaymentsKyselyDb,
    private log: FastifyInstance['log'],
    private redis: Redis,
    private buyerService: BuyerService,
    private apiDb: ApiKyselyDb,
    private usersService: UsersService,
    private monthlyInterest = 0.02923,
  ) {}

  getMonthlyInterest(value: number, maxInstallments?: number | null) {
    if (!maxInstallments) {
      return []
    }

    const installments = Array.from({ length: maxInstallments }, (_, i) => i + 1)

    return installments.map((n) => ({
      installment: n,
      value: this.calculateMonthlyInterest(value, n),
    }))
  }

  calculateMonthlyInterest(value: number, installment: number, i = this.monthlyInterest) {
    if (installment === 1) {
      return value
    }

    return Math.floor((value * i * (1 + i) ** installment) / ((1 + i) ** installment - 1))
  }

  calculateTotalNetValue(monthlyPayment: number, installment: number, i = this.monthlyInterest) {
    if (installment === 1) {
      return monthlyPayment
    }

    return Math.ceil((monthlyPayment * ((1 + i) ** installment - 1)) / (i * (1 + i) ** installment))
  }

  async getLeadCreatedEventData(
    cmCookie: string,
    {
      hash,
      email,
      fullName,
      telephone,
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent,
      funnelCreatedLead,
      pageId,
    }: TrackCheckoutLeadBody,
    dispatcher: ReturnType<typeof createDispatcher>,
    log: FastifyBaseLogger | null,
  ) {
    const { offerId, ownerId, projectId } = await this.productsDb
      .selectFrom('Offers')
      .leftJoin('Products', 'Products.id', 'Offers.productId')
      .select(['Offers.id as offerId', 'Offers.ownerId', 'Products.projectId'])
      .where('Offers.hash', '=', hash)
      .executeTakeFirstOrThrow()

    try {
      const eventPayload = {
        visitorId: cmCookie,
        ownerId,
        projectId: projectId!,
        pageId,
        offerId,
        email,
        fullName,
        telephone: telephone ? telephone.replace(/\D/gm, '') : undefined,
        utmSource,
        utmMedium,
        utmCampaign,
        utmTerm,
        utmContent,
      }

      if (!funnelCreatedLead) {
        await dispatcher.dispatch('crm.lead.create.v1', eventPayload, { logger: log })
        return { message: 'Lead created successfully' }
      }

      await dispatcher.dispatch('crm.lead.upsert.v2', eventPayload, { logger: log })
      return { message: 'Lead updated successfully' }
    } catch (err) {
      return {
        message: `Lead could not be ${!funnelCreatedLead ? 'created' : 'updated'}: ${
          (err as Error).message
        }`,
      }
    }
  }

  async processCheckoutOffer(
    {
      checkoutOfferBody,
      cmCookie,
      dispatcher,
      offer,
      oneClickBuyData,
      orderBumps,
      paymentsServices,
      leadId,
    }: {
      checkoutOfferBody: CheckoutOffer
      cmCookie: string
      dispatcher: PaymentsEventDispatcher
      offer: CheckoutOfferBody
      oneClickBuyData?: OneClickBuyPayload
      orderBumps: {
        id: string
        originalPrice: number
        newPrice: number | null
      }[]
      paymentsServices: CoreServices
      leadId: string
    },
    log: FastifyBaseLogger | null,
  ) {
    const gateways = paymentsServices.gateway.getGatewaysStream()

    const buyer = {
      id: undefined as string | undefined,
      email: checkoutOfferBody.buyer?.email,
      name: checkoutOfferBody.buyer?.name,
      telephone: checkoutOfferBody.buyer?.telephone,
      address: checkoutOfferBody.buyer?.address,
      document: checkoutOfferBody.buyer?.document,
    }
    const errors: Array<{ message: string }> = []
    let cardId: string | undefined
    let checkoutResponse: CheckoutResponse | undefined
    let isPaid = false
    let success = false
    let successfulGatewayId: string | undefined

    const missingAddress = offer.requiredAddress && !checkoutOfferBody.buyer?.address.zipCode

    if (missingAddress) {
      errors.push({ message: 'Address is required' })
    }

    for await (const gateway of gateways) {
      if (oneClickBuyData && oneClickBuyData.gatewayId !== gateway.id) {
        errors.push({
          message: 'Invalid gateway for one click buy',
        })

        continue
      }

      // Do not process checkout if the address is required and not provided
      if (missingAddress) {
        continue
      }

      const oneClickBuyExternalIds = oneClickBuyData
        ? {
            ...(await paymentsServices.buyer.getBuyerAndCardExternalIds(
              gateway.id,
              oneClickBuyData?.buyerId,
              oneClickBuyData?.cardId,
            )),
            ...oneClickBuyData,
          }
        : undefined

      const provider = await getGatewayProvider(gateway)

      buyer.email = buyer.email || oneClickBuyExternalIds?.buyerEmail!
      buyer.name = buyer.name || oneClickBuyExternalIds?.buyerName!
      buyer.telephone = buyer.telephone || oneClickBuyExternalIds?.buyerPhone!
      buyer.address = buyer.address || oneClickBuyExternalIds?.buyerAddress!
      buyer.document = buyer.document || oneClickBuyExternalIds?.buyerDocument!

      const [ok, error, result] = await t(
        paymentsServices.gateway.processTransaction(
          provider,
          checkoutOfferBody,
          offer,
          oneClickBuyExternalIds,
          orderBumps,
          [cmCookie],
          leadId,
        ),
      )

      if (!ok) {
        errors.push({ message: String(error) })

        await dispatcher.dispatch(
          'checkout.transaction.error.v1',
          {
            buyerEmail: buyer.email,
            buyerId: oneClickBuyData?.buyerId,
            buyerName: buyer.name,
            offerId: offer.id,
            ownerId: offer.ownerId,
            projectId: offer.projectId,
            type: checkoutOfferBody.type,
            leadId,
          },
          { logger: log },
        )

        continue
      }

      if (result.type === 'credit' && result.status === 'failed') {
        errors.push({ message: `Gateway ${gateway.name.toUpperCase()}: Transaction failed` })
        continue
      }

      const offers = [offer, ...orderBumps]

      const subtotal = offers.reduce((acc, _offer) => {
        return acc + _offer.originalPrice
      }, 0)

      const discount = offers.reduce((acc, _offer) => {
        return this.calculateDiscount(acc, _offer)
      }, 0)

      const totalAmount = subtotal - discount

      buyer.id = result.buyerId
      cardId = result.cardId
      checkoutResponse = {
        ...result,
        totalAmount,
      }
      success = true
      successfulGatewayId = gateway.id

      if (result.type === 'subscription') {
        if (offer.ownerId === Env.CLICKMAX_OWNER_ID) {
          const [firstName, lastName] = buyer.name.split(/(?<=^\S+)\s/)
          await this.usersService.createUser(
            {
              id: result.buyerId,
              firstName: firstName || buyer.name,
              lastName: lastName || '-',
              email: buyer.email,
            },
            log,
          )
        }

        await dispatcher.dispatch(
          'checkout.subscription.created.v1',
          {
            buyerEmail: buyer.email,
            buyerId: result.buyerId,
            buyerName: buyer.name,
            offerId: offer.id,
            ownerId: offer.ownerId,
            projectId: offer.projectId,
            subscriptionId: result.id,
            leadId,
          },
          {
            mode: 'realtime',
            logger: log,
          },
        )

        // Send email
        const seller = await paymentsServices.seller.getSeller(offer.ownerId)
        const { subtotal, discount, total } = getCheckoutValues(
          {
            id: offer.id,
            originalPrice: offer.originalPrice,
            newPrice: offer.newPrice,
          },
          orderBumps,
        )
        const recurrence = await this.db
          .selectFrom('Recurrences')
          .innerJoin('GatewayRecurrences', 'GatewayRecurrences.recurrenceId', 'Recurrences.id')
          .innerJoin('Subscriptions', 'Subscriptions.gatewayRecurrenceId', 'GatewayRecurrences.id')
          .select('Recurrences.duration as accessMonths')
          .where('Subscriptions.id', '=', result.id)
          .executeTakeFirstOrThrow()

        const supportEmail = offer.supportEmail || seller.email

        void dispatcher.dispatch(
          'hermes.send.template.email.v1',
          {
            to: buyer.email,
            template: {
              alias: 'cm-subscription-created-template',
              model: {
                productName: offer.name,
                supportEmail:
                  offer.ownerId === Env.CLICKMAX_OWNER_ID
                    ? Env.CLICKMAX_SUPPORT_EMAIL
                    : supportEmail,
                email: buyer.email,
                name: buyer.name,
                transactionId: result.id,
                purchaseDate: formatDate(new Date(), 'dd/MM/yyyy'),
                subtotal,
                discount,
                total,
                accessMonths: recurrence.accessMonths,
                gracePeriod: offer.paymentMethods.recurrence?.gracePeriod,
              },
            },
          },
          { logger: log, mode: 'realtime' },
        )

        isPaid = true

        break
      }

      const eventPayload = {
        buyerEmail: buyer.email,
        buyerId: result.buyerId,
        buyerName: buyer.name,
        offerId: offer.id,
        ownerId: offer.ownerId,
        projectId: offer.projectId,
        transactionId: result.id,
        expirationDate: new Date().toISOString(),
        type: checkoutOfferBody.type,
        leadId,
      }

      await dispatcher.dispatch('checkout.transaction.created.v1', eventPayload, { logger: log })

      if (result.type === 'pix') {
        const parsedExpirationDate = new Date(result.expirationDate)
        const expirationDateTime =
          result.expirationDate && !Number.isNaN(parsedExpirationDate.getTime())
            ? parsedExpirationDate
            : addMinutes(new Date(), 5)

        await dispatcher.dispatch(
          'checkout.pix.generated.v1',
          {
            ...eventPayload,
            expirationDate: expirationDateTime.toISOString(),
          },
          { logger: log, mode: 'realtime' },
        )

        if (checkoutResponse.type === 'pix')
          checkoutResponse.expirationDateTime = expirationDateTime

        const seller = await paymentsServices.seller.getSeller(offer.ownerId)

        const formattedExpirationDateTime = format(
          toZonedTime(expirationDateTime, 'America/Sao_Paulo'),
          "dd/MM/yyyy 'às' HH:mm",
        )

        const qrCodeBase64 = await generatePixQRCode(result.code, this.log)
        await this.redis.set(`{clickmax-payments}:qrcode:${result.id}`, qrCodeBase64 as string)

        const qrCodeUrl = `${Env.VITE_PAYMENTS_API_BASE_URL}/checkout/qrcode/${result.id}`

        const supportEmail = offer.supportEmail || seller.email

        void dispatcher.dispatch(
          'hermes.send.template.email.v1',
          {
            to: eventPayload.buyerEmail,
            template: {
              alias: 'cm-finalize-purchase-pix-template',
              model: {
                productName: offer.name,
                imgQRCode: qrCodeUrl,
                pixCode: result.code,
                supportEmail:
                  offer.ownerId === Env.CLICKMAX_OWNER_ID
                    ? Env.CLICKMAX_SUPPORT_EMAIL
                    : supportEmail,
                email: eventPayload.buyerEmail,
                expirationDateTime: formattedExpirationDateTime,
              },
            },
          },
          {
            logger: log,
            mode: 'realtime',
          },
        )

        isPaid = false

        break
      }

      if (result.type === 'boleto') {
        await dispatcher.dispatch(
          'checkout.boleto.generated.v1',
          {
            ...eventPayload,
            expirationDate: new Date(result.expirationDate).toISOString(),
          },
          { logger: log, mode: 'realtime' },
        )

        const seller = await paymentsServices.seller.getSeller(offer.ownerId)

        const dueDate = format(toZonedTime(result.expirationDate, 'UTC'), 'dd/MM/yyyy')

        const supportEmail = offer.supportEmail || seller.email

        void dispatcher.dispatch(
          'hermes.send.template.email.v1',
          {
            to: eventPayload.buyerEmail,
            template: {
              alias: 'cm-boleto-generated-template',
              model: {
                productName: offer.name,
                expirationDate: dueDate,
                code: result.barcode,
                linkSeeBoleto: result.boletoUrl,
                supportEmail:
                  offer.ownerId === Env.CLICKMAX_OWNER_ID
                    ? Env.CLICKMAX_SUPPORT_EMAIL
                    : supportEmail,
                email: eventPayload.buyerEmail,
              },
            },
          },
          {
            logger: log,
            mode: 'realtime',
          },
        )

        isPaid = false

        break
      }

      if (result.type === 'credit' && result.status === 'paid') {
        // Offers que dão acesso à Clickmax
        if (
          offer.ownerId === Env.CLICKMAX_OWNER_ID &&
          ![
            Env.MONEY_CLUB_OFFER_ID,
            Env.MONEY_CLUB_BUMP_OFFER_ID,
            'a8d26159-0d42-4459-8992-f88221b082b9', // Money Club Semestral
            '011ba55b-30c5-4251-a00c-08c05b499e16', // Biblioteca de Prompts
            '99af2f0e-44e7-45ae-9520-49d63303ce2e', // Furion Recorrente
            '74a46c8d-3a67-43ae-8d17-2598bccf2572', // Checklist de Lançamento de Micro-Oferta
            '6b0a5370-ec07-4dcb-8f55-94fcd9e4d315', // Mindset Outlier
            'c393e64c-a34d-4192-bec1-f4deaa5abd86', // Mindset Outlier - 01
          ].includes(offer.id)
        ) {
          const [firstName, lastName] = buyer.name.split(/(?<=^\S+)\s/)
          await this.usersService.createUser(
            {
              id: result.buyerId,
              firstName: firstName || buyer.name,
              lastName: lastName || '-',
              email: buyer.email,
            },
            log,
          )
        }

        const offers = [offer, ...orderBumps]

        for (const offer of offers) {
          //todo: https://linear.app/bilhontech/issue/CXP-52/refatorar-criacao-de-produtos-outsider
          // Envio do webhook para o Outsider
          if (
            [
              Env.MONEY_CLUB_OFFER_ID,
              Env.MONEY_CLUB_BUMP_OFFER_ID,
              'a8d26159-0d42-4459-8992-f88221b082b9', // Money Club Semestral
              '011ba55b-30c5-4251-a00c-08c05b499e16', // Biblioteca de Prompts
              'af9b90e6-fffa-40d7-8d97-de9791e2df97', // Clickmax Personal 1 ano | Exclusivo Webinário | 40% OFF
              'da54a63b-3194-47dd-83ab-6a00996a3975', // Clickmax Business Anual com 40% de desconto + Bônus
              'cacea0a0-5b87-4e58-a6ce-85394f70c0d6', // Clickmax Personal Semestral
              '9e59a0b0-9dc0-401a-8ddc-3c0ce8c4220d', // Clickmax Personal Anual
              'a5ac0db1-e543-4559-bb2b-2e680c505c9e', // Máquina Milionária
              '2cb604e5-e528-4613-abd6-20dfdc901209', // Máquina Milionária - 01
              '6b0a5370-ec07-4dcb-8f55-94fcd9e4d315', // Mindset Outlier
              'c393e64c-a34d-4192-bec1-f4deaa5abd86', // Mindset Outlier - 01
              '05a62750-79e5-4efa-8c59-ae6ff7dd3b53', // Clickmax Personal | Anual (Oferta Principal) Upsell
              '42ee378c-953b-40ee-ae21-5273f8e4861e', // Clickmax Personal | Semestral Downsell
              '5e3cf735-a5a7-4bf4-aaae-68a112a2cf56', // Clickmax Personal | Anual (à vista) Upsell
              '0aa4c9b8-d848-42c5-8f24-397ec0120c42', // Clickmax Personal | Semestral (à vista) Downsell
              '6b985fab-f8f3-4c0a-9f7e-9b6a9215a989', // Oferta Webinário | Clickmax Business Trimestral
              'ce3c3789-5d7b-4a1a-8b14-a1c493f3963d', // Oferta Webinário | Clickmax Business Semestral
              '37b1cc21-9abc-41c4-8c09-00f287ff3d80', // Oferta Webinário | Clickmax Business Anual
              '09ab4bd4-f9e3-4a67-a8d5-ea1033de8147',
              'fbf5b503-f885-4071-842e-e4032d68f989',
            ].includes(offer.id)
          ) {
            const payload = {
              id: result.id,
              name: buyer.name,
              email: buyer.email,
              cpf: checkoutOfferBody.buyer?.document,
              telephone: buyer.telephone,
              offerId: offer.id,
            }

            this.log.info({ payload }, 'updateSubscriptionStatusByExternalId')

            this.queues.plan.add('outsiderSubscription', {
              payload,
              status: 'active',
            })
          }
        }

        const [transaction, page, orderBumpsOffers] = await Promise.all([
          this.db
            .selectFrom('Transactions')
            .select(['createdAt', 'amount'])
            .where('id', '=', result.id)
            .executeTakeFirstOrThrow(),
          checkoutOfferBody?.pageId
            ? this.apiDb
                .selectFrom('Pages')
                .innerJoin('Domains', 'Pages.domainId', 'Domains.id')
                .select(['Pages.name as name', 'Pages.slug', 'Domains.name as domain'])
                .where('Pages.id', '=', checkoutOfferBody.pageId)
                .executeTakeFirst()
            : null,
          this.productsDb
            .selectFrom('Offers')
            .select(['id as offerId', 'productId', 'newPrice', 'originalPrice', 'name'])
            .where(
              'id',
              'in',
              orderBumps.map((o) => o.id),
            )
            .execute(),
        ])

        void dispatcher.dispatch(
          'checkout.transaction.paid.v1',
          { ...eventPayload, orderBumps: orderBumpsOffers.map((o) => o.offerId) },
          {
            mode: 'realtime',
            logger: log,
          },
        )

        this.queues.webhook.add(
          'outgoingIngest',
          {
            ownerId: offer.ownerId,
            trigger: 'SALE_MADE',
            body: {
              email: buyer.email,
              document: buyer.document,
              firstName: buyer.name.split(' ')[0] || buyer.name,
              lastName: buyer.name.split(' ')[1] || '',
              phone:
                `${buyer.telephone?.countryCode}${buyer.telephone?.areaCode}${buyer.telephone?.number}` ||
                '',
              city: buyer.address.city,
              state: buyer.address.state,
              country: buyer.address.country,
              address: formatAddress(buyer.address),
              offerId: offer.id,
              productId: offer.productId,
              productName: offer.name,
              saleDate: new Date(transaction.createdAt).toISOString(),
              price: offer.newPrice || offer.originalPrice,
              utmSource: checkoutOfferBody.utmSource || '',
              utmMedium: checkoutOfferBody.utmMedium || '',
              utmCampaign: checkoutOfferBody.utmCampaign || '',
              utmTerm: checkoutOfferBody.utmTerm || '',
              utmContent: checkoutOfferBody.utmContent || '',
              pageUrl: page
                ? `https://${page.domain}/${page.slug}`
                : `${Env.VITE_PAYMENTS_BASE_URL}/${offer.hash}`,
              pageName: page ? page.name : '',
              gateway: gateway.name,
              orderBumps: orderBumpsOffers.map((o) => ({
                offerId: o.offerId,
                productId: o.productId,
                price: o.newPrice || o.originalPrice,
                productName: o.name,
              })),
              transactionId: result.id,
            },
          },
          { attempts: 1 },
        )

        // Send email
        const seller = await paymentsServices.seller.getSeller(offer.ownerId)
        const { subtotal, discount } = getCheckoutValues(
          {
            id: offer.id,
            originalPrice: offer.originalPrice,
            newPrice: offer.newPrice,
          },
          orderBumps,
        )
        const total = (transaction.amount / 100).toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })

        const supportEmail = offer.supportEmail || seller.email

        void dispatcher.dispatch(
          'hermes.send.template.email.v1',
          {
            to: buyer.email,
            template: {
              alias: 'cm-finalize-purchase-credit-template',
              model: {
                productName: offer.name,
                supportEmail:
                  offer.ownerId === Env.CLICKMAX_OWNER_ID
                    ? Env.CLICKMAX_SUPPORT_EMAIL
                    : supportEmail,
                email: buyer.email,
                transactionId: result.id,
                purchaseDate: formatDate(new Date(), 'dd/MM/yyyy'),
                subtotal,
                discount,
                total,
              },
            },
          },
          {
            logger: log,
            mode: 'realtime',
          },
        )

        isPaid = true

        break
      }

      break
    }

    return {
      buyer: {
        id: buyer.id,
        email: buyer.email!,
        name: buyer.name!,
        telephone: buyer.telephone!,
        address: buyer.address!,
        document: buyer.document!,
      },
      cardId,
      checkoutResponse,
      errors,
      gatewayId: successfulGatewayId,
      isPaid,
      leadId,
      success,
    }
  }

  // The newPrice, if 0, must not be applied because it will generate a zero value for the purschase and the event of purchase will not be raised.
  private calculateDiscount(
    acc: number,
    _offer: { id: string; originalPrice: number; newPrice: number | null },
  ): number {
    return (
      acc +
      (_offer.newPrice !== null && _offer.newPrice !== 0
        ? _offer.originalPrice - _offer.newPrice
        : 0)
    )
  }

  async checkExistingBuyerAndCard(
    provider: GatewayProvider,
    buyerEmail: string,
    card: CheckExistingBuyerAndCardBody['card'],
  ) {
    const buyer = await this.db
      .selectFrom('Buyers')
      .leftJoin('GatewayBuyers', (join) =>
        join
          .onRef('GatewayBuyers.buyerId', '=', 'Buyers.id')
          .on('GatewayBuyers.gatewayId', '=', provider.id),
      )
      .select([
        'Buyers.id',
        'Buyers.name',
        'Buyers.email',
        'Buyers.document',
        'Buyers.telephone',
        'Buyers.address',
        'Buyers.visitors',
        'Buyers.leadId',
        'GatewayBuyers.id as gatewayBuyerId',
        'GatewayBuyers.externalId as externalBuyerId',
      ])
      .where('Buyers.email', '=', buyerEmail)
      .executeTakeFirst()

    if (!buyer) return { buyer: undefined, card: undefined }

    let { externalBuyerId, gatewayBuyerId } = buyer

    if (!externalBuyerId || !gatewayBuyerId) {
      const [firstName, lastName] = buyer.name.split(/(?<=^\S+)\s/)

      if (!firstName || !lastName) throw httpErrors.badRequest('Invalid name')

      const response = await this.buyerService.storeGatewayBuyer(
        provider,
        {
          buyerId: undefined, // External buyer ID
          name: buyer.name,
          email: buyer.email,
          document: buyer.document,
          telephone: buyer.telephone,
          address: buyer.address,
          visitors: buyer.visitors,
          leadId: buyer.leadId,
        },
        { id: buyer.id, visitors: [] },
        firstName,
        lastName,
      )

      externalBuyerId = response.buyerExternalId
      gatewayBuyerId = response.gatewayBuyerId
    }

    const listCards = await provider.listCards({ customerId: externalBuyerId })

    const existingCardInGateway = listCards.items.find(
      (externalCard) =>
        externalCard.cardBrand.toLowerCase() === card.brand.toLowerCase() &&
        externalCard.lastDigits === card.lastDigits &&
        externalCard.expirationMonth === Number(card.expirationMonth) &&
        externalCard.expirationYear === Number(card.expirationYear) % 2000 &&
        externalCard.firstDigits === card.firstDigits,
    )

    if (!existingCardInGateway) {
      return {
        buyer: {
          id: buyer.id,
          gatewayBuyerId,
          externalId: externalBuyerId,
        },
        card: undefined,
      }
    }

    const existingCardInDb = await this.db
      .selectFrom('GatewayBuyerCards')
      .select(['id'])
      .where('gatewayBuyerId', '=', buyer.gatewayBuyerId)
      .where('externalId', '=', existingCardInGateway.id)
      .where(sql`LOWER(brand)`, '=', existingCardInGateway.cardBrand.toLowerCase())
      .where('firstDigits', '=', existingCardInGateway.firstDigits)
      .where('lastDigits', '=', existingCardInGateway.lastDigits)
      .where('expirationMonth', '=', String(existingCardInGateway.expirationMonth))
      .where('expirationYear', '=', String(existingCardInGateway.expirationYear % 2000))
      .executeTakeFirst()

    let gatewayBuyerCardId: string

    if (!existingCardInDb) {
      const hasCard = await this.db
        .selectFrom('GatewayBuyerCards')
        .where('GatewayBuyerCards.gatewayBuyerId', '=', buyer.gatewayBuyerId)
        .executeTakeFirst()

      const cardDb = await this.db
        .insertInto('GatewayBuyerCards')
        .values({
          gatewayBuyerId,
          externalId: existingCardInGateway.id,
          holderName: existingCardInGateway.holderName,
          brand: existingCardInGateway.cardBrand,
          firstDigits: existingCardInGateway.firstDigits,
          lastDigits: existingCardInGateway.lastDigits,
          expirationMonth: String(existingCardInGateway.expirationMonth),
          expirationYear: String(existingCardInGateway.expirationYear % 2000),
          isDefault: !hasCard,
        })
        .returning(['id'])
        .executeTakeFirstOrThrow()

      gatewayBuyerCardId = cardDb.id
    } else {
      gatewayBuyerCardId = existingCardInDb.id
    }

    return {
      buyer: {
        id: buyer.id,
        gatewayBuyerId: gatewayBuyerId,
        externalId: externalBuyerId,
      },
      card: {
        id: gatewayBuyerCardId,
        externalId: existingCardInGateway.id,
      },
    }
  }

  async createCardRefusedEvent(
    {
      dispatcher,
      buyer,
      lead,
      offer,
      cardLastDigits,
      buyerEmail,
      buyerName,
      buyerTelephone,
      error,
    }: {
      dispatcher: ReturnType<typeof createDispatcher>
      buyer?: { id: string }
      lead: { id: string }
      offer: {
        id: string
        ownerId: string
        projectId: string
        productId: string
        name: string
        originalPrice: number
        newPrice: number | null
        type: string
      }
      cardLastDigits: string
      buyerEmail: string
      buyerName: string
      buyerTelephone: { countryCode: string; areaCode: string; number: string }
      error: unknown
    },
    log: FastifyBaseLogger | null,
  ) {
    try {
      await dispatcher.dispatch(
        'card.refused.v1',
        {
          buyerId: buyer?.id,
          leadId: lead.id,
          offerId: offer.id,
          ownerId: offer.ownerId,
          projectId: offer.projectId,
          cardLastDigits,
          error,
        },
        { mode: 'realtime', logger: log },
      )

      this.queues.webhook.add(
        'outgoingIngest',
        {
          ownerId: offer.ownerId,
          trigger: 'REFUSED_CARD',
          body: {
            buyerId: buyer ? buyer.id : '00000000-0000-0000-0000-000000000000',
            leadId: lead.id,
            offerId: offer.id,
            offerName: offer.name,
            offerPrice: offer.newPrice || offer.originalPrice,
            offerType: offer.type,
            buyerEmail,
            buyerName,
            buyerTelephone:
              `${buyerTelephone.countryCode}${buyerTelephone.areaCode}${buyerTelephone.number}`.replace(
                /\D/gm,
                '',
              ),
            ownerId: offer.ownerId,
            projectId: offer.projectId,
            productId: offer.productId,
            refusedDate: new Date().toISOString(),
          },
        },
        {
          attempts: 1,
        },
      )
    } catch (error) {
      throw httpErrors.internalServerError(`Error creating card refused event: ${error}`)
    }
  }

  async processCheckoutDebt(
    {
      checkoutOfferBody,
      transactionsIds,
      ownerId,
      paymentsServices,
      dispatcher,
    }: {
      checkoutOfferBody: CheckoutDebt
      transactionsIds: string[]
      ownerId: string
      paymentsServices: CoreServices
      dispatcher: PaymentsEventDispatcher
    },
    log: FastifyBaseLogger | null,
  ) {
    const gateways = paymentsServices.gateway.getGatewaysStream()

    let cardId: string | undefined
    let checkoutResponse: CheckoutDebtResponse | undefined
    let isPaid = false
    let success = false
    let successfulGatewayId: string | undefined

    const transactions = await this.db
      .selectFrom('Transactions')
      .where('id', 'in', transactionsIds)
      .select((eb) => [eb.fn.sum('amount').$castTo<number>().as('totalAmount')])
      .select(['offerId', 'trackingId', 'subscriptionId', 'createdAt'])
      .groupBy(['offerId', 'trackingId', 'subscriptionId', 'createdAt'])
      .executeTakeFirst()

    const errors: Array<{ message: string }> = []

    if (!transactions || !transactions?.totalAmount) {
      errors.push({ message: 'Transaction not found' })

      return {
        cardId,
        checkoutResponse,
        errors,
        gatewayId: successfulGatewayId,
        isPaid,
        success,
      }
    }

    const offer = await this.productsDb
      .selectFrom('Offers')
      .innerJoin('Products', 'Products.id', 'Offers.productId')
      .where('Offers.id', '=', transactions.offerId)
      .select([
        'Offers.id',
        'Offers.ownerId',
        'Products.projectId',
        'Products.id as productId',
        'Offers.name',
        'Offers.newPrice',
        'Offers.originalPrice',
        'Offers.hash',
      ])
      .executeTakeFirst()

    const tracking = await this.db
      .selectFrom('Trackings')
      .where('id', '=', transactions.trackingId)
      .select([
        'affiliationHash',
        'utmSource',
        'utmCampaign',
        'utmMedium',
        'utmTerm',
        'utmContent',
        'pageId',
      ])
      .executeTakeFirst()

    if (!offer) {
      errors.push({ message: 'Offer not found' })

      return {
        cardId,
        checkoutResponse,
        errors,
        gatewayId: successfulGatewayId,
        isPaid,
        success,
      }
    }

    const buyer = await this.db
      .selectFrom('Buyers')
      .select(['id', 'email', 'name', 'leadId', 'address', 'document', 'telephone', 'visitors'])
      .where('Buyers.id', '=', ownerId)
      .executeTakeFirst()

    if (!buyer) {
      errors.push({ message: 'Buyer not found' })
      return {
        cardId,
        checkoutResponse,
        errors,
        gatewayId: successfulGatewayId,
        isPaid,
        success,
      }
    }

    for await (const gateway of gateways) {
      const provider = await getGatewayProvider(gateway)

      const [ok, error, result] = await t(
        paymentsServices.gateway.processTransactionDebt(
          provider,
          buyer,
          transactions.totalAmount,
          checkoutOfferBody,
          offer,
          transactions.subscriptionId,
          transactionsIds,
          tracking?.affiliationHash,
        ),
      )

      await this.redis.del(`{clickmax-accounts}:user:${buyer.id}`)

      if (!ok) {
        errors.push({ message: String(error) })

        await dispatcher.dispatch(
          'checkout.transaction.error.v1',
          {
            buyerEmail: buyer.email,
            buyerName: buyer.name,
            offerId: offer.id,
            ownerId: offer.ownerId,
            projectId: offer.projectId,
            type: checkoutOfferBody.type,
          },
          { mode: 'realtime', logger: log },
        )

        continue
      }

      if (result.type === 'credit' && result.status === 'failed') {
        errors.push({ message: `Gateway ${gateway.name.toUpperCase()}: Transaction failed` })
        continue
      }

      buyer.id = result.buyerId
      cardId = result.cardId
      checkoutResponse = {
        ...result,
        totalAmount: transactions.totalAmount,
      }
      success = true
      successfulGatewayId = gateway.id

      const eventPayload = {
        buyerEmail: buyer.email,
        buyerId: result.buyerId,
        buyerName: buyer.name,
        offerId: offer.id,
        ownerId: offer.ownerId,
        projectId: offer.projectId,
        transactionId: result.id,
        expirationDate: new Date().toISOString(),
        type: checkoutOfferBody.type,
      }

      await dispatcher.dispatch('checkout.transaction.created.v1', eventPayload, {
        mode: 'realtime',
        logger: log,
      })

      if (result.type === 'pix') {
        const expirationDateTime = new Date(result.expirationDate) || addMinutes(new Date(), 5)

        await dispatcher.dispatch(
          'checkout.pix.generated.v1',
          {
            ...eventPayload,
            expirationDate: expirationDateTime.toISOString(),
          },
          { mode: 'realtime', logger: log },
        )

        if (checkoutResponse?.type === 'pix')
          checkoutResponse.expirationDateTime = expirationDateTime

        const formattedExpirationDateTime = format(
          toZonedTime(expirationDateTime, 'America/Sao_Paulo'),
          "dd/MM/yyyy 'às' HH:mm",
        )

        const qrCodeBase64 = await generatePixQRCode(result.code, this.log)
        await this.redis.set(`{clickmax-payments}:qrcode:${result.id}`, qrCodeBase64 as string)

        const qrCodeUrl = `${Env.VITE_PAYMENTS_BASE_URL}/checkout/qrcode/${result.id}`

        void dispatcher.dispatch(
          'hermes.send.template.email.v1',
          {
            to: eventPayload.buyerEmail,
            template: {
              alias: 'cm-finalize-purchase-pix-template',
              model: {
                productName: offer.name,
                imgQRCode: qrCodeUrl,
                pixCode: result.code,
                supportEmail: Env.CLICKMAX_SUPPORT_EMAIL,
                email: eventPayload.buyerEmail,
                expirationDateTime: formattedExpirationDateTime,
              },
            },
          },
          {
            logger: log,
            mode: 'realtime',
          },
        )

        isPaid = false

        break
      }

      if (result.type === 'boleto') {
        await dispatcher.dispatch(
          'checkout.boleto.generated.v1',
          {
            ...eventPayload,
            expirationDate: new Date(result.expirationDate).toISOString(),
          },
          { mode: 'realtime', logger: log },
        )

        const dueDate = format(toZonedTime(result.expirationDate, 'UTC'), 'dd/MM/yyyy')

        void dispatcher.dispatch(
          'hermes.send.template.email.v1',
          {
            to: eventPayload.buyerEmail,
            template: {
              alias: 'cm-boleto-generated-template',
              model: {
                productName: offer.name,
                expirationDate: dueDate,
                code: result.barcode,
                linkSeeBoleto: result.boletoUrl,
                supportEmail: Env.CLICKMAX_SUPPORT_EMAIL,
                email: eventPayload.buyerEmail,
              },
            },
          },
          {
            logger: log,
            mode: 'realtime',
          },
        )

        isPaid = false

        break
      }

      if (result.type === 'credit' && result.status === 'paid') {
        void dispatcher.dispatch('checkout.transaction.paid.v1', eventPayload, {
          mode: 'realtime',
          logger: log,
        })

        const page = tracking?.pageId
          ? await this.apiDb
              .selectFrom('Pages')
              .innerJoin('Domains', 'Pages.domainId', 'Domains.id')
              .select(['Pages.name as name', 'Pages.slug', 'Domains.name as domain'])
              .where('Pages.id', '=', tracking.pageId)
              .executeTakeFirst()
          : null

        this.queues.webhook.add(
          'outgoingIngest',
          {
            ownerId: offer.ownerId,
            trigger: 'SALE_MADE',
            body: {
              email: buyer.email,
              document: buyer.document,
              firstName: buyer.name.split(' ')[0] || buyer.name,
              lastName: buyer.name.split(' ')[1] || '',
              phone:
                `${buyer.telephone?.countryCode}${buyer.telephone?.areaCode}${buyer.telephone?.number}` ||
                '',
              city: buyer.address.city,
              state: buyer.address.state,
              country: buyer.address.country,
              address: formatAddress(buyer.address),
              offerId: offer.id,
              productId: offer.productId,
              productName: offer.name,
              saleDate: new Date(transactions.createdAt).toISOString(),
              price: offer.newPrice || offer.originalPrice,
              utmSource: tracking?.utmSource || '',
              utmMedium: tracking?.utmMedium || '',
              utmCampaign: tracking?.utmCampaign || '',
              utmTerm: tracking?.utmTerm || '',
              utmContent: tracking?.utmContent || '',
              pageUrl: page
                ? `https://${page.domain}/${page.slug}`
                : `${Env.VITE_PAYMENTS_BASE_URL}/${offer.hash}`,
              pageName: page ? page.name : '',
              gateway: gateway.name,
              orderBumps: [],
              transactionId: result.id,
            },
          },
          { attempts: 1 },
        )

        void dispatcher.dispatch(
          'hermes.send.template.email.v1',
          {
            to: buyer.email,
            template: {
              alias: 'cm-finalize-purchase-credit-template',
              model: {
                productName: offer.name,
                supportEmail: Env.CLICKMAX_SUPPORT_EMAIL,
                email: buyer.email,
                transactionId: result.id,
                purchaseDate: formatDate(new Date(), 'dd/MM/yyyy'),
                subtotal: transactions.totalAmount.toLocaleString('pt-BR', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }),
                discount: '0',
                total: transactions.totalAmount.toLocaleString('pt-BR', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }),
              },
            },
          },
          {
            logger: log,
            mode: 'realtime',
          },
        )

        isPaid = true

        break
      }

      break
    }

    return {
      cardId,
      checkoutResponse,
      errors,
      gatewayId: successfulGatewayId,
      isPaid,
      success,
    }
  }
}
