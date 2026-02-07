import { randomUUID } from 'node:crypto'
import { getOrCreateLead, updateLead } from '../util/lead.js'
import { removeTagToLeads } from '../util/tag.js'

export const cluster = false

export default ({ dbWebhook: { Query }, crmDb }) => {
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

    const telephone = body['contact[phone]']?.replace(/\D/g, '')

    const leadPayload = {
      email: body['contact[email]'],
      name: `${body['contact[first_name]']} ${body['contact[last_name]']}`,
      ...(telephone !== '' && { telephone }),
    }

    const tagNames = extractTags(body['contact[tags]'])

    switch (body.type) {
      case 'subscribe': {
        return await getOrCreateLead({ lead: leadPayload, ownerId, tagNames })
      }
      case 'update': {
        /*
          Passamos tagNames vazio porque o ActiveCampaign envia o evento 'update' antes dos eventos de tag
          Isso evita que o lead seja atualizado com tags antigas antes das novas alterações serem processadas
        */
        const { leadId } = await getOrCreateLead({ lead: leadPayload, ownerId, tagNames: [] })
        return await updateLead({ ownerId, lead: { id: leadId, ...leadPayload } })
      }
      case 'contact_tag_added': {
        return await getOrCreateLead({
          lead: leadPayload,
          ownerId,
          tagNames: [...tagNames, body.tag],
        })
      }
      case 'contact_tag_removed': {
        const tag = await crmDb
          .selectFrom('Tags')
          .select('id')
          .where('name', '=', body.tag)
          .where('ownerId', '=', ownerId)
          .executeTakeFirst()

        if (tag) {
          const { leadId } = await getOrCreateLead({ lead: leadPayload, ownerId, tagNames })
          return await removeTagToLeads({ leadIds: [leadId], tagId: tag.id, ownerId })
        }

        return await getOrCreateLead({ lead: leadPayload, ownerId, tagNames })
      }
      default:
    }
  }

  function extractTags(value) {
    return (value || '')
      .split(', ')
      .map(tag => tag.trim())
      .filter(tag => tag !== '')
  }
}
