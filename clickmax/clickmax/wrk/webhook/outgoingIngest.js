import { randomUUID } from 'node:crypto'
import issueNFe from '../nfe/index.js'
import createLeadAndTagInActiveCampaign from '../activeCampaign/index.js'

const TEN_MINUTES = 1000 * 60 * 10

export const cluster = false

export default ({ dbWebhook: { Query }, queues, paymentsDb, productsDb }) => {
  return async function({ data: { ownerId, trigger, body = {}, headers = {} } }) {
    const outgoings = await new Query({ tableName: 'Outgoings', deletedAt: 'deleted_at' })
      .select('id', 'platform', 'trigger', 'url', 'api_tokens', 'configs')
      .where({
        owner_id: ownerId,
        trigger,
        active: true,
      })
      .fetchAll()
      .run()
    for await (const outgoing of outgoings) {
      let newBody
      let newHeaders

      switch (outgoing.platform) {
        case 'notadoinfoprodutor':
        case 'notazz': {
          const nfe = await issueNFe(paymentsDb, productsDb, outgoing, body, headers)
          newBody = nfe?.body ? nfe.body : body
          newHeaders = nfe?.headers ? nfe.headers : headers
          break
        }
        case 'activecampaignout': {
          const activeCampaign = await createLeadAndTagInActiveCampaign(Query, outgoing, body, headers)
          newBody = activeCampaign?.body ? activeCampaign.body : body
          newHeaders = activeCampaign?.headers ? activeCampaign.headers : headers
          break
        }
        default:
          newBody = body
          newHeaders = headers
          break
      }

      const recordId = randomUUID()
      await new Query({ tableName: 'OutgoingRecords' })
        .insert({
          id: recordId,
          outgoing_id: outgoing.id,
          current_status: 'PROCESSING',
          body: JSON.stringify(newBody),
          headers: JSON.stringify(newHeaders),
        })
        .run()

      queues.webhook.add(
        'outgoingProcess',
        {
          recordId,
          outgoingId: outgoing.id,
        },
        {
          attempts: 4,
          backoff: TEN_MINUTES,
        },
      )
    }
  }
}
