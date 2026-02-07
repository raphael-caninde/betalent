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

    const status = body.venda.status
    const tagNames = ['monetizze', status]

    const product = body.produto.chave
    const productName = body.produto.nome
    const value = Number(body.venda.valor) * 100
    const email = body.comprador.email

    const clientName = body.comprador.nome
    const clientPhone = body.comprador.telefone?.replace(/\D/g, '') || null

    const leadPayload = {
      email,
      name: clientName,
      telephone: clientPhone,
      utmCampaign: null,
      utmSource: null,
      utmContent: null,
      utmMedium: null,
      utmTerm: null,
    }
    const lead = await getOrCreateLead({ lead: leadPayload, ownerId, tagNames })

    if (status === 'Completa') {
      queues.sale.add('store', {
        ownerId,
        product,
        productName,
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
