import { randomUUID } from 'node:crypto'
import { tictoSubscriptionConfig } from '@clickmax/config'
import { getOrCreateLead } from '../util/lead.js'

export const cluster = false

export default ({ dbWebhook: { Query }, productsDb, queues }) => {
  return async function({ data: { incomingId, ownerId, body, headers } }) {
    await new Query({ tableName: 'IncomingRecords' })
      .insert({
        id: randomUUID(),
        incoming_id: incomingId,
        current_status: 'COMPLETED',
        body,
        headers,
      })
      .run()

    const status = body.status
    const tagNames = ['ticto', status]

    const product = body.item.product_id
    const value = Number(body.order.paid_amount)
    const email = body.customer.email
    const clientName = body.customer.name

    const clientDDI = body.customer?.phone?.ddi?.replace(/\D/g, '') || null
    const clientDDD = body.customer?.phone?.ddd?.replace(/\D/g, '') || null
    const clientNumber = body.customer?.phone?.number?.replace(/\D/g, '') || null

    const clientPhone = clientNumber ? `${clientDDI}${clientDDD}${clientNumber}` : null

    const source = body.query_params?.src
    const tracking = body.tracking

    const leadPayload = {
      email,
      name: clientName,
      telephone: clientPhone,
      utmCampaign: tracking?.utm_campaign,
      utmSource: tracking?.utm_source,
      utmContent: tracking?.utm_content,
      utmMedium: tracking?.utm_medium,
      utmTerm: tracking?.utm_term,
    }
    const lead = await getOrCreateLead({ lead: leadPayload, ownerId, tagNames })

    let shouldProcessSale = status === 'authorized' || status === 'paid'

    if (ownerId === env.CLICKMAX_API_OWNER_ID) {
      const offer = await productsDb
        .selectFrom('Offers')
        .select('Offers.additionalInfo')
        .where(eb => eb.ref('Offers.additionalInfo', '->>').key('plan').key('items').key('ticto_code'), '=', body.item.offer_code)
        .where('Offers.ownerId', '=', ownerId)
        .executeTakeFirst()

      // const offer = offers.find(
      //   o => o?.additionalInfo?.plan?.items?.ticto_code === body.item?.offer_code,
      // )

      if (offer) {
        queues.plan.add(
          'tictoSubscription',
          {
            ownerId,
            buyer: {
              email: body.customer.email,
              document: body.customer?.type === 'person' ? body.customer?.cpf : body.customer?.cnpj,
              code: body.customer.code,
              name: body.customer.name,
              telephone: {
                countryCode: body.customer?.phone?.ddi,
                areaCode: body.customer?.phone?.ddd,
                number: body.customer?.phone?.number,
              },
            },
            platformExternalId: body.producer.id,
            status: body.status,
            value: Number(body.order.paid_amount),
            product: body.item.product_id,
            offer: body.item?.offer_code,
            order: body.order?.hash,
            transaction: body?.transaction?.hash,
            subscription: body?.subscriptions?.[0]?.id || null,
            method: body.payment_method,
            installments: body.order?.installments || 1,
            trial: body.item.trial_days || 0,
            accessFor: body.item.days_of_access || 30,
            subscriptionInterval: body?.subscriptions?.[0]?.interval || undefined,
            cancelatedAt: body?.subscriptions?.[0]?.canceled_at || undefined,
            createdAt: body.status_date || undefined,
          },
          tictoSubscriptionConfig,
        )

        shouldProcessSale = false
      }
    }

    if (shouldProcessSale) {
      queues.sale.add('store', {
        ownerId,
        product,
        productName: body.item.product_name,
        value,
        email,
        clientName,
        clientPhone,
        source,
        leadId: lead.leadId,
        utmSource: leadPayload?.utmSource || '',
        utmMedium: leadPayload?.utmMedium || '',
        utmCampaign: leadPayload?.utmCampaign || '',
        utmTerm: leadPayload?.utmTerm || '',
        utmContent: leadPayload?.utmContent || '',
      })
    }
  }
}
