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

    let status

    let product
    let productName
    let value
    let email

    let clientName
    let clientPhone

    let source
    let tracking

    if (body.status && body.status !== 'abandoned') {
      status = body.status

      product = body.product
      productName = body.product_name
      value = 0
      email = body.email

      clientName = body.name
      clientPhone = body.phone?.replace(/\D/g, '') || null

      source = body.source
      tracking = null
    } else {
      status = body.order_status

      product = body.Product.product_id
      productName = body.Product.product_name
      value = Number(body.Commissions.my_commission)
      email = body.Customer.email

      clientName = body.Customer.full_name
      clientPhone = body.Customer.mobile?.replace(/\D/g, '') || null

      source = body.TrackingParameters.src
      tracking = body.TrackingParameters
    }

    const tagNames = ['kiwify', status]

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

    if (status === 'paid') {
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
