import { randomUUID } from 'node:crypto'
import { hotmartSubscriptionConfig } from '@clickmax/config'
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

    const status = body.event

    const tagNames = ['hotmart', status]

    const product = body.data.product.ucode
    const productName = body.data.product.name
    const value = Number(body.data.purchase?.original_offer_price.value || 0) * 100
    const email = body.data.buyer.email

    const clientName = body.data.buyer.name
    const clientPhone = body.data.buyer.checkout_phone?.replace(/\D/g, '') || null

    const leadPayload = {
      email,
      name: clientName,
      telephone: clientPhone,
      utmCampaign: null,
      utmSource: body.data.purchase?.origin?.sck || null,
      utmContent: null,
      utmMedium: null,
      utmTerm: null,
    }
    const lead = await getOrCreateLead({ lead: leadPayload, ownerId, tagNames })

    let shouldProcessSale = status === 'PURCHASE_COMPLETE'

    if (ownerId === env.CLICKMAX_API_OWNER_ID) {
      const data = body.data

      const offerCode = data.purchase?.offer?.code

      if (offerCode) {
        const offer = await productsDb
          .selectFrom('Offers')
          .select('Offers.additionalInfo')
          .where(eb => eb.ref('Offers.additionalInfo', '->>').key('plan').key('items').key('hotmart_code'), '=', offerCode)
          .where('Offers.ownerId', '=', ownerId)
          .executeTakeFirst()

        if (offer) {
          queues.plan.add(
            'hotmartSubscription',
            {
              ownerId,
              buyer: {
                email: data.buyer?.email,
                document: data.buyer?.document,
                code: data.subscription?.subscriber?.code || data.subscriber?.code || 'hotmart',
                name: data.buyer?.name,
                telephone: {
                  countryCode: undefined,
                  areaCode: undefined,
                  number: data.buyer?.checkout_phone,
                },
              },
              status: data.purchase?.status,
              value: Number(data.purchase?.original_offer_price?.value || 0) * 100,
              product: data.product.id || data.product.ucode,
              offer: data.purchase?.offer?.code,
              order: body.id,
              transaction: data.purchase?.transaction,
              subscription: data.subscription?.id || data.subscription ? 'hotmart' : null,
              method: data.purchase?.payment?.type,
            },
            hotmartSubscriptionConfig,
          )

          shouldProcessSale = false
        }
      }
    }

    if (shouldProcessSale) {
      queues.sale.add('store', {
        ownerId,
        product,
        productName,
        value,
        email,
        clientName,
        clientPhone,
        source: body.data.purchase?.origin?.sck || null,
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
