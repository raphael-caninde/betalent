import { randomUUID } from 'node:crypto'

export const cluster = false

export default ({ dbWebhook: { Query } }) => {
  return async function({ data: { incomingId, body, headers } }) {
    await new Query({ tableName: 'IncomingRecords' })
      .insert({
        id: randomUUID(),
        incoming_id: incomingId,
        current_status: 'COMPLETED',
        body,
        headers,
      })
      .run()
  }
}
