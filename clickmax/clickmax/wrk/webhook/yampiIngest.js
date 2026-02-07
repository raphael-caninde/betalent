import { randomUUID } from 'node:crypto'
import { getOrCreateLead } from '../util/lead.js'

export const cluster = false

export default ({ dbWebhook: { Query }, queues }) => {
  return async function({ data: { incomingId, ownerId, body, headers, apiTokens } }) {
    await new Query({ tableName: 'IncomingRecords' })
      .insert({
        id: randomUUID(),
        incoming_id: incomingId,
        current_status: 'COMPLETED',
        body,
        headers,
      })
      .run()

    switch (body.event) {
      case 'order.created':
      case 'order.paid':
      case 'order.status.updated':
        await handleProcessOrder(body, ownerId, ['yampi'])
        break
      case 'customer.created':
        await handleCustomerCreated(body, ownerId, ['yampi'])
        break
      case 'customer.address.created':
        await handleCustomerAddressCreated(apiTokens, body, ownerId, ['yampi'])
        break
      case 'cart.reminder':
        await handleCartReminder(body, ownerId, ['yampi'])
        break
      case 'transaction.payment.refused':
        await handlePaymentRefused(body, ownerId, ['yampi'])
        break
      /*
      Futuramente podemos usar os eventos abaixo, mas hoje não precisamos
      - order.invoice.created
      - order.invoice.updated
      - product.created
      - product.updated
      - product.deleted
      - product.inventory.updated
      */
    }
  }

  async function handleProcessOrder(body, ownerId, tagNames) {
    const customer = body.resource.customer.data

    const leadPayload = {
      email: customer.email,
      name: customer.name || customer.razao_social,
      telephone: customer.phone.full_number,
      utmCampaign: body.resource.utm_campaign || customer.utm_campaign,
      utmSource: body.resource.utm_source || customer.utm_source,
      utmContent: body.resource.utm_content,
      utmMedium: body.resource.utm_medium,
      utmTerm: body.resource.utm_term,
    }
    const lead = await getOrCreateLead({ lead: leadPayload, ownerId, tagNames })

    if (body.resource.status.data.alias === 'paid') {
      for (const item of body.resource.items.data) {
        queues.sale.add('store', {
          ownerId,
          product: item.product_id,
          productName: item.sku.data.title,
          value: item.price,
          email: customer.email,
          clientName: customer.name || customer.razao_social,
          clientPhone: customer.phone.full_number,
          source: body.resource.utm_source || customer.utm_source,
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

  async function handleCustomerCreated(body, ownerId, tagNames) {
    const lead = {
      email: body.resource.email,
      name: body.resource.name || body.resource.razao_social,
      telephone: body.resource.phone.full_number,
      city: body.resource.city,
      state: body.resource.state_registration,
      address: body.resource.addresses?.data[0]?.full_address || null,
      utmCampaign: body.resource.utm_campaign,
      utmContent: body.resource.utm_content,
      utmMedium: body.resource.utm_medium,
      utmSource: body.resource.utm_source,
      utmTerm: body.resource.utm_term,
    }
    await getOrCreateLead({ lead, ownerId, tagNames })
  }

  async function handleCustomerAddressCreated(apiTokens, body, ownerId, tagNames) {
    const customer = await getCustomer(apiTokens, body)

    if (customer.data !== undefined) {
      const lead = {
        email: customer.data.email,
        name: customer.data.name,
      }
      const newLead = await getOrCreateLead({ lead, ownerId, tagNames })

      const updateLeadData = {
        id: newLead.leadId,
        address: body.resource.full_address,
        city: body.resource.city,
        state: body.resource.uf,
        telephone: customer.data.phone.full_number,
      }
      await updateLead(updateLeadData, ownerId)
    }
  }

  async function handleCartReminder(body, ownerId, tagNames) {
    const customer = body.resource.customer.data

    const lead = {
      email: customer.email,
      name: customer.name || customer.razao_social,
      telephone: customer.phone.full_number,
      utmCampaign: body.resource.utm_campaign || customer.utm_campaign,
      utmSource: body.resource.utm_source || customer.utm_source,
      utmContent: body.resource.utm_content,
      utmMedium: body.resource.utm_medium,
      utmTerm: body.resource.utm_term,
    }
    await getOrCreateLead({ lead, ownerId, tagNames })
  }

  async function handlePaymentRefused(body, ownerId, tagNames) {
    const customer = body.resource.customer.data
    const cart = body.resource.cart.data

    const lead = {
      email: customer.email,
      name: customer.name || customer.razao_social,
      telephone: customer.phone.full_number,
      utmCampaign: cart.utm_campaign || customer.utm_campaign,
      utmSource: cart.utm_source || customer.utm_source,
      utmContent: cart.utm_content,
      utmMedium: cart.utm_medium,
      utmTerm: cart.utm_term,
    }
    await getOrCreateLead({ lead, ownerId, tagNames })
  }

  async function getCustomer(apiTokens, body) {
    return await fetch(`https://api.dooki.com.br/v2/${apiTokens.alias}/customers/${body.resource.customer_id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'User-Token': apiTokens.token,
        'User-Secret-Key': apiTokens.secret,
      },
    }).then(response => response.json())
  }

  async function updateLead(lead, ownerId) {
    if (!lead.id) return

    return await fetch(`${env.CLICKMAX_CRM_API_URL}/leads/manual`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        [env.CLICKMAX_INTERNAL_HEADER]: env.CLICKMAX_INTERNAL_SECRET,
        [env.CLICKMAX_INTERNAL_HEADER_OID]: ownerId,
      },
      body: JSON.stringify(lead),
    })
  }
}
