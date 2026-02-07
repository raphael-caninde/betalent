import { randomUUID } from 'node:crypto'

export const cluster = false

export default ({ dbWebhook: { Query } }) => {
  return async function({ data: { recordId, outgoingId }, opts, attemptsMade }) {
    if (attemptsMade >= opts.attempts) {
      await registerAttempt({
        recordId,
        attemptsMade,
        status: 'FAILED',
        currentStatus: 'FAILED',
        data: {
          message: 'number of attempts exceeded',
        },
      })

      return 'number of attempts exceeded'
    }

    const outgoingQuery = new Query({ tableName: 'Outgoings' })
      .select('url', 'token')
      .where({
        id: outgoingId,
      })
      .fetch()
      .run()

    const recordQuery = new Query({ tableName: 'OutgoingRecords' })
      .select('body', 'headers')
      .where({
        id: recordId,
      })
      .fetch()
      .run()

    const [
      [outgoing],
      [record],
    ] = await Promise.all([
      outgoingQuery,
      recordQuery,
    ])

    if (!outgoing) {
      return 'Outgoing not found'
    }

    if (!record) {
      return 'Record not found'
    }

    const response = await fetch(outgoing.url + (record.body?.outgoing_path || ''), {
      method: record.body?.outgoing_method || 'POST',
      headers: {
        ...record.headers,
        'Content-Type': 'application/json',
        'cm-token': outgoing.token,
      },
      body: JSON.stringify(record.body),
    })

    if (!response.ok) {
      const data = {
        status: response.status,
        statusText: response.statusText,
      }
      try {
        const json = await response.json()
        data.body = json
      } catch (error) {}

      await registerAttempt({
        recordId,
        attemptsMade,
        status: 'FAILED',
        currentStatus: 'DELAYED',
        data,
      })

      throw new Error('Request Failed')
    }

    await registerAttempt({
      recordId,
      attemptsMade,
      status: 'COMPLETED',
      currentStatus: 'COMPLETED',
      data: undefined,
    })
  }

  function registerAttempt({
    recordId,
    attemptsMade,
    status,
    currentStatus,
    data,
  }) {
    const attemptInsertQuery = new Query({ tableName: 'OutgoingAttempts' })
      .insert({
        id: randomUUID(),
        outgoing_record_id: recordId,
        status,
        data,
        attempt: attemptsMade,
      })
      .run()

    const recordUpdateQuery = new Query({ tableName: 'OutgoingRecords', updatedAt: 'updated_at' })
      .where({
        id: recordId,
      })
      .update({
        current_status: currentStatus,
      })
      .run()

    return Promise.all([
      attemptInsertQuery,
      recordUpdateQuery,
    ])
  }
}
