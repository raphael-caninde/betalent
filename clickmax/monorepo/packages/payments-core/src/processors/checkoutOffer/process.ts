import { formatDate } from 'date-fns'
import type { ProcessorContext } from '../../queue/context.js'
import type { ProcessCheckoutOfferSchema } from '../../queue/models.js'
import { Env } from '../../util/environment.js'
import { getCheckoutValues } from '../../util/getCheckoutValues.js'

export async function processCheckoutOfferJob(
  data: ProcessCheckoutOfferSchema,
  context: ProcessorContext,
) {
  const { cmCookie, oneClickBuyData, offer, checkoutOfferBody, orderBumps } = data.data

  // Process checkout
  const { buyer, cardId, checkoutResponse, gatewayId, isPaid, leadId, success, errors } =
    await context.paymentsServices.checkout.processCheckoutOffer(
      {
        ...data.data,
        dispatcher: context.dispatcher,
        paymentsServices: context.paymentsServices,
      },
      context.log,
    )

  // Actions if checkout is successful
  if (success) {
    // Save checkoutResponse in Redis
    await context.redis.hset(
      `{clickmax-payments}:checkout_offer:${data.jobId}`,
      'result',
      JSON.stringify({ message: 'Checkout succeeded', result: checkoutResponse }),
    )
    context.paymentsServices.buyer.setBuyerOneClickBuy(
      cmCookie,
      gatewayId!,
      buyer.id!,
      cardId || oneClickBuyData?.cardId,
      leadId,
    )
    if (isPaid) {
      await context.paymentsServices.transaction.processTransactionPaid(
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
        context.dispatcher,
        context.log,
      )
    }
  }

  const paymentTypeMap = {
    credit: 'Cartão de crédito',
    subscription: 'Cartão de crédito',
    boleto: 'Boleto',
    pix: 'Pix',
    default: 'Método de pagamento não identificado',
  }

  const paymentType = paymentTypeMap[checkoutOfferBody.type || 'default']
  const { total } = getCheckoutValues(
    {
      id: offer.id,
      originalPrice: offer.originalPrice,
      newPrice: offer.newPrice,
    },
    orderBumps,
  )

  // Error if checkout failed
  if (!success) {
    await context.redis.hset(
      `{clickmax-payments}:checkout_offer:${data.jobId}`,
      'result',
      JSON.stringify({ message: 'Checkout failed', error: errors[0]?.message }),
    )

    void context.dispatcher.dispatch(
      'hermes.send.template.email.v1',
      {
        to: buyer.email,
        template: {
          alias: 'cm-checkout-failed-template',
          model: {
            productName: offer.name,
            purchaseDate: formatDate(new Date(), 'dd/MM/yyyy'),
            paymentType,
            total,
            email: buyer.email,
            linkCheckout: checkoutOfferBody.linkCheckout,
            helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
          },
        },
      },
      { logger: context.log, mode: 'realtime' },
    )
  }

  return checkoutResponse
}
