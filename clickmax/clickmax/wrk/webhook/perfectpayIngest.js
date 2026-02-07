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

    const status = body.sale_status_detail
    const tagNames = ['perfectpay', status]

    const product = body.product.code
    const productName = body.product.name
    const value = Number(body.sale_amount) * 100
    const email = body.customer.email

    const clientName = body.customer.full_name
    const clientPhone = body.customer.phone_formated_ddi?.replace(/\D/g, '') || null

    const source = body.metadata.src
    const tracking = body.tracking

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

    if (status === 'approved') {
      queues.sale.add('store', {
        ownerId,
        product,
        productName,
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
