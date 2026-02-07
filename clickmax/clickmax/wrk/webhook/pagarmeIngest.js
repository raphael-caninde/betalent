import { randomUUID } from 'node:crypto'
import { getOrCreateLead } from '../util/lead.js'

export const cluster = false

export default ({ dbWebhook: { Query }, queues }) => {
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

    const status = body.order_status
    const tagNames = ['pagarme', status]

    const email = body.Customer.email
    const clientName = body.Customer.name
    const clientPhone = body.Customer.mobile?.replace(/\D/g, '') || null
    const product = body.Product.product_id
    const value = Number(body.Commissions.my_commission)
    const tracking = body.TrackingParameters

    const leadPayload = {
      email,
      name: clientName,
      telephone: clientPhone,
      utmCampaign: tracking?.utm_campaign || null,
      utmSource: tracking?.utm_source || null,
      utmContent: tracking?.utm_content || null,
      utmMedium: tracking?.utm_medium || null,
      utmTerm: tracking?.utm_term || null,
    }
    const lead = await getOrCreateLead({ lead: leadPayload, ownerId, tagNames })

    if (status === 'paid') {
      queues.sale.add('store', {
        ownerId,
        product,
        value,
        email,
        clientName,
        clientPhone,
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
