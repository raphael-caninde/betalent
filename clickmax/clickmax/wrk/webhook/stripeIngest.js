import { randomUUID } from 'node:crypto'
import { stripeSubscriptionConfig } from '@clickmax/config'
import { getOrCreateLead } from '../util/lead.js'
import Stripe from 'stripe'

export const cluster = false

export default ({ dbWebhook: { Query }, productsDb, queues }) => {
  return async function({ data: { incomingId, ownerId, body, headers, token, eventType } }) {
    await new Query({ tableName: 'IncomingRecords' })
      .insert({
        id: randomUUID(),
        incoming_id: incomingId,
        current_status: 'COMPLETED',
        body,
        headers,
      })
      .run()

    await retrieveCustomerAndCreateLeads(body, token, ownerId)

    switch (eventType) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(body, token, ownerId)
        break
      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(body, token, ownerId)
        break
      default:
        break
    }
  }

  async function handleCheckoutSessionCompleted(body, token, ownerId) {
    const stripe = new Stripe(token)
    const products = await stripe.checkout.sessions.listLineItems(body.id)

    const status = body.payment_status
    const tagNames = ['stripe', status]

    const email = body.customer_details.email || body.customer_email
    const clientName = body.customer_details.name
    const clientPhone = body.customer_details.phone

    const lead = await createLeads({
      email,
      name: clientName,
      telephone: clientPhone,
      ownerId,
      tagNames,
    })

    if (body.payment_status === 'paid' && body.status === 'complete') {
      for (const item of products.data) {
        queues.sale.add('store', {
          ownerId,
          product: item.price.product,
          productName: item.description,
          value: item.amount_total,
          email,
          clientName,
          clientPhone,
          leadId: lead.leadId,
        })
      }
    }

    if (ownerId === env.CLICKMAX_API_OWNER_ID) {
      const { offer, matchingProduct } = await getOfferAndProduct(products, ownerId)

      if (offer && matchingProduct) {
        const method = filterPaymentMethod(body?.payment_method_types?.[0])
        const telephone = parsePhone(clientPhone)

        queues.plan.add(
          'stripeSubscription',
          {
            ownerId,
            buyer: {
              email,
              code: body?.customer,
              name: clientName,
              telephone,
            },
            status: body?.payment_status,
            value: Number(matchingProduct.amount_total),
            product: matchingProduct.price.product,
            offer: matchingProduct.price.product,
            order: body?.id,
            transaction: body?.payment_intent,
            method,
            stripeSubscriptionId: body?.subscription,
          },
          stripeSubscriptionConfig,
        )
      }
    }
  }

  async function handleInvoicePaymentSucceeded(body, token, ownerId) {
    const products = body.lines

    const status = body.status
    const tagNames = ['stripe', status]

    const email = body.customer_email
    const clientName = body.customer_name
    const clientPhone = body.customer_phone

    const lead = await createLeads({
      email,
      name: clientName,
      telephone: clientPhone,
      ownerId,
      tagNames,
    })

    if (status === 'paid') {
      for (const item of products.data) {
        queues.sale.add('store', {
          ownerId,
          product: item.price.product,
          productName: item.description,
          value: item.price.unit_amount,
          email,
          clientName,
          clientPhone,
          leadId: lead.leadId,
        })
      }
    }

    if (ownerId === env.CLICKMAX_API_OWNER_ID) {
      const { offer, matchingProduct } = await getOfferAndProduct(products, ownerId)

      if (offer && matchingProduct) {
        const paymentMethod = await getPaymentMethod(body, token)
        const method = filterPaymentMethod(paymentMethod?.type || '')
        const telephone = parsePhone(clientPhone)

        queues.plan.add(
          'stripeSubscription',
          {
            ownerId,
            buyer: {
              email,
              code: body?.customer,
              name: clientName,
              telephone,
            },
            status: body?.status,
            value: Number(matchingProduct.price.unit_amount),
            product: matchingProduct.price.product,
            offer: matchingProduct.price.product,
            order: body?.id,
            transaction: body?.id,
            subscription: body?.subscription || 'stripe-subscription',
            method,
            stripeSubscriptionId: body?.subscription, // TODO: remove after payments deployment
          },
          stripeSubscriptionConfig,
        )
      }
    }
  }

  async function getOfferAndProduct(products, ownerId) {
    const offers = await productsDb
      .selectFrom('Offers')
      .select('Offers.additionalInfo')
      .where('Offers.ownerId', '=', ownerId)
      .execute()

    const offer = offers.find(o =>
      products.data.some(product =>
        o?.additionalInfo?.plan?.items?.stripe_code === product.price?.product,
      ),
    )

    const matchingProduct = products.data.find(product =>
      product.price?.product === offer?.additionalInfo?.plan?.items?.stripe_code,
    )

    return { offer, matchingProduct }
  }

  async function getPaymentMethod(body, token) {
    const stripe = new Stripe(token)

    if (body.payment_intent) {
      try {
        const paymentIntent = await stripe.paymentIntents.retrieve(body.payment_intent)
        return paymentIntent.payment_method_types[0]
      } catch (error) {
        return null
      }
    }

    if (body.subscription) {
      try {
        const subscription = await stripe.subscriptions.retrieve(body.subscription)
        const paymentMethod = await stripe.paymentMethods.retrieve(subscription.default_payment_method)
        return paymentMethod.type
      } catch (error) {
        return null
      }
    }

    return null
  }

  async function retrieveCustomerAndCreateLeads(body, token, ownerId) {
    try {
      const stripe = new Stripe(token)
      const customer = await stripe.customers.retrieve(body.customer)
      return await createLeads({
        email: customer.email,
        name: customer.name,
        telephone: customer.phone,
        ownerId,
        tagNames: ['stripe'],
      })
    } catch (error) {
      console.error(error)
    }
  }

  async function createLeads({ email, name, telephone, ownerId, tagNames }) {
    const leadPayload = {
      email,
      name,
      ...(telephone && { telephone: telephone.startsWith('+') ? telephone.slice(1) : telephone }),
    }
    return await getOrCreateLead({ lead: leadPayload, ownerId, tagNames })
  }
}

function filterPaymentMethod(paymentType) {
  switch (paymentType) {
    case 'card':
      return 'credit_card'
    case 'boleto':
      return 'bank_slip'
    case 'pix':
      return 'pix'
    default:
      return 'credit_card'
  }
}

function parsePhone(phone) {
  if (!phone) {
    return {
      countryCode: '',
      areaCode: '',
      number: '',
    }
  }

  const normalizedPhone = phone.startsWith('+') ? phone.slice(1) : phone

  const countryCode = normalizedPhone.slice(0, 2)
  const areaCode = normalizedPhone.slice(2, 4)
  const number = normalizedPhone.slice(4)

  return {
    countryCode,
    areaCode,
    number,
  }
}
