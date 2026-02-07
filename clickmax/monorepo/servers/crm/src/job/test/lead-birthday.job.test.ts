import { randomUUID } from 'node:crypto'
import type { FastifyInstance } from 'fastify'
import { describe, expect, test } from 'vitest'
import { crmDb, eventsDb } from '../../util/tests/databases.js'
import { createTestFastifyInstance } from '../../util/tests/fastify.js'
import { createFakeLeads } from '../../util/tests/leads.js'
import { leadBirthdayJob } from '../handlers/lead-birthday.job.js'

describe('lead-birthday-job', () => {
  test('lead-birthday-job', async () => {
    const setup = await createTestFastifyInstance()

    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)

    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)

    const oneMonthAfterToday = new Date()
    oneMonthAfterToday.setMonth(oneMonthAfterToday.getMonth() + 1)

    const oneWeekAfterToday = new Date()
    oneWeekAfterToday.setUTCDate(oneWeekAfterToday.getUTCDate() + 7)

    const dates = [
      {
        date: new Date(),
        expected: 1,
        kind: 'same_day',
      },
      {
        date: yesterday,
        expected: 0,
        kind: 'invalid',
      },
      {
        date: tomorrow,
        expected: 1,
        kind: 'day_before',
      },
      {
        date: oneMonthAfterToday,
        expected: 1,
        kind: 'month_before',
      },
      {
        date: undefined,
        expected: 0,
        kind: 'invalid',
      },
    ]

    for (const { date, expected, kind } of dates) {
      const [lead] = await createFakeLeads(randomUUID(), null, 1, undefined, undefined, date)

      await leadBirthdayJob({
        crmDb,
        dispatcher: setup.dispatcher,
      } as FastifyInstance)

      const events = await eventsDb
        .selectFrom('Messages')
        .where('Messages.event', '=', 'crm.lead.birthday.reminder.v1')
        .where((eb) => {
          return eb.and({
            'Messages.payload': {
              leadId: lead?.id,
              kind,
            },
          })
        })
        .select('Messages.id')
        .execute()

      expect(events).toHaveLength(expected)

      if (events[0]) {
        await eventsDb.deleteFrom('Messages').where('id', '=', events[0].id).execute()
      }

      await crmDb
        .updateTable('Leads')
        .where('id', '=', lead!.id)
        .set({
          birthday: null,
        })
        .executeTakeFirstOrThrow()
    }
  })
})
