import { randomUUID } from 'node:crypto'
import { tmbSubscriptionConfig } from '@clickmax/config'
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

    const status = body.status_pedido
    const tagNames = ['TMB', status]

    const product = body.code
    const value = Number(body.valor_total)
    const email = body.email
    const clientName = body.cliente

    const telephone = body.telefones || body.telefone_ativo
    const clientPhone = telephone.replace('+', '') || null

    const utmCampaign = body.utm_campaign || body.utm_last_campaign
    const utmSource = body.utm_source || body.utm_last_source
    const utmContent = body.utm_content || body.utm_last_content
    const utmMedium = body.utm_medium || body.utm_last_medium

    const leadPayload = {
      email,
      name: clientName,
      telephone: clientPhone,
      utmCampaign,
      utmSource,
      utmContent,
      utmMedium,
    }
    const lead = await getOrCreateLead({ lead: leadPayload, ownerId, tagNames })

    let shouldProcessSale = status === 'Efetivado'

    if (ownerId === env.CLICKMAX_API_OWNER_ID) {
      const offer = await productsDb
        .selectFrom('Offers')
        .select('Offers.additionalInfo')
        .where(eb => eb.ref('Offers.additionalInfo', '->>').key('plan').key('items').key('tmb_code'), '=', body.code)
        .where('Offers.ownerId', '=', ownerId)
        .executeTakeFirst()

      if (offer) {
        const telephone = parsePhone(clientPhone)
        queues.plan.add(
          'tmbSubscription',
          {
            ownerId,
            buyer: {
              email,
              document: body.documento,
              name: clientName,
              telephone,
            },
            status,
            value: Number(value * 100),
            product: body.code,
            offer: body.code,
            order: body.pedido,
            transaction: body.id,
            subscription: body.pedido,
            // TMB só vende no boleto
            method: 'bank_slip',
          },
          tmbSubscriptionConfig,
        )

        shouldProcessSale = false
      }
    }

    if (shouldProcessSale) {
      queues.sale.add('store', {
        ownerId,
        product,
        productName: body.lancamento,
        value: Number(value * 100),
        email,
        clientName,
        clientPhone,
        leadId: lead.leadId,
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
      })
    }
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
