import type { FastifyInstance } from 'fastify'
import { sql } from 'kysely'

export async function leadBirthdayJob({ crmDb, dispatcher, log }: FastifyInstance) {
  const today = new Date()

  const oneWeekAfterToday = new Date()
  oneWeekAfterToday.setUTCDate(today.getUTCDate() + 7)

  const oneMonthAfterToday = new Date()
  oneMonthAfterToday.setUTCMonth(today.getUTCMonth() + 1)

  const oneDayAfterToday = new Date()
  oneDayAfterToday.setUTCDate(today.getUTCDate() + 1)

  const leads = crmDb
    .selectFrom('Leads')
    .select([
      'id',
      sql<'same_day' | 'day_before' | 'week_before' | 'month_before'>`CASE
        WHEN EXTRACT(MONTH FROM "birthday") = ${
          today.getUTCMonth() + 1
        } AND EXTRACT(DAY FROM "birthday") = ${today.getUTCDate()} THEN 'same_day'

        WHEN EXTRACT(MONTH FROM "birthday") = ${
          oneDayAfterToday.getUTCMonth() + 1
        } AND EXTRACT(DAY FROM "birthday") = ${oneDayAfterToday.getUTCDate()} THEN 'day_before'

        WHEN EXTRACT(MONTH FROM "birthday") = ${
          oneWeekAfterToday.getUTCMonth() + 1
        } AND EXTRACT(DAY FROM "birthday") = ${oneWeekAfterToday.getUTCDate()} THEN 'week_before'

        WHEN EXTRACT(MONTH FROM "birthday") = ${
          oneMonthAfterToday.getUTCMonth() + 1
        } AND EXTRACT(DAY FROM "birthday") = ${oneMonthAfterToday.getUTCDate()} THEN 'month_before'

      END`.as('kind'),
    ])
    .where('birthday', 'is not', null)
    .where('deletedAt', 'is', null)
    .where((eb) =>
      eb.or([
        eb.and([
          eb(sql`EXTRACT(MONTH FROM "birthday")`, '=', today.getUTCMonth() + 1),
          eb(sql`EXTRACT(DAY FROM "birthday")`, '=', today.getUTCDate()),
        ]),
        eb.and([
          eb(sql`EXTRACT(MONTH FROM "birthday")`, '=', oneDayAfterToday.getUTCMonth() + 1),
          eb(sql`EXTRACT(DAY FROM "birthday")`, '=', oneDayAfterToday.getUTCDate()),
        ]),
        eb.and([
          eb(sql`EXTRACT(MONTH FROM "birthday")`, '=', oneWeekAfterToday.getUTCMonth() + 1),
          eb(sql`EXTRACT(DAY FROM "birthday")`, '=', oneWeekAfterToday.getUTCDate()),
        ]),
        eb.and([
          eb(sql`EXTRACT(MONTH FROM "birthday")`, '=', oneMonthAfterToday.getUTCMonth() + 1),
          eb(sql`EXTRACT(DAY FROM "birthday")`, '=', oneMonthAfterToday.getUTCDate()),
        ]),
      ]),
    )
    .stream()

  for await (const lead of leads) {
    await dispatcher.dispatch(
      'crm.lead.birthday.reminder.v1',
      {
        leadId: lead.id,
        kind: lead.kind,
      },
      { logger: log },
    )
  }
}
