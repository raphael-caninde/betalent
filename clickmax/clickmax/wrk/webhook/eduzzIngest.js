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

    const status = body.event

    const tagNames = ['eduzz', status]

    const product = body.product_cod
    const productName = body.pro_name
    const value = Number(body.trans_paid) * 100
    const email = body.cus_email

    const clientName = body.cus_name
    const clientPhone = body.cus_cel?.replace(/\D/g, '') || body.cus_tel?.replace(/\D/g, '') || body.cus_tel2?.replace(/\D/g, '') || null

    const source = body.tracker_utm_content || body.utm_content

    const leadPayload = {
      email,
      name: clientName,
      telephone: clientPhone,
      utmCampaign: body.tracker_utm_campaign || body.utm_campaign || null,
      utmSource: body.tracker_utm_source || body.utm_source || null,
      utmContent: body.tracker_utm_content || body.utm_content || null,
      utmMedium: body.tracker_utm_medium || body.utm_medium || null,
      utmTerm: null,
    }
    const lead = await getOrCreateLead({ lead: leadPayload, ownerId, tagNames })

    if (status === 'invoice_paid') {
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
