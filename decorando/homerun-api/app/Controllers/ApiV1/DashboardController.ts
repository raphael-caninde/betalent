import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import Class from 'App/Models/Class'
import Client from 'App/Models/Client'
import Question from 'App/Models/Question'
import { DashboardValidator } from 'App/Validators/dashboardAdmin/DashboardValidator'
import { DateTime, Interval } from 'luxon'

export default class DashboardController {
  public async index({ response, request }: HttpContextContract) {
    const { year, month } = await request.validate(DashboardValidator)

    const months = [
      'Janeiro',
      'Fevereiro',
      'Março',
      'Abril',
      'Maio',
      'Junho',
      'Julho',
      'Agosto',
      'Setembro',
      'Outubro',
      'Novembro',
      'Dezembro',
    ]
    const firstRegisterDate = await Client.query()
      .select('created_at')
      .orderBy('created_at')
      .first()

    const yearInterval = Interval.fromDateTimes(
      firstRegisterDate!.createdAt.startOf('year'),
      DateTime.now().endOf('year')
    )
      .splitBy({ year: 1 })
      .map((d) => ({ option: d.start!.toFormat('yyyy'), value: d.start!.toFormat('yyyy') }))

    const lastClients = await Client.query()
      .whereHas('clientClasses', (builder) =>
        builder.whereHas('class', (builderClass) => builderClass.where('isPaid', true))
      )
      .orderBy('createdAt')
      .limit(10)

    const searchPeriod = year && month ? 'DATE' : 'MONTH'

    const clientsTotalQuery = Client.query().count('* as total')

    const clientsTotalMonthQuery = Client.query()
      .select(Database.raw(`${searchPeriod}(created_at) as createdAt`))
      .match(
        [year, (query) => query.whereRaw(`YEAR(created_at) = ?`, [year!])],
        [
          year && month,
          (query) =>
            query.whereRaw(`MONTH(created_at) = ? AND YEAR(created_at) = ?`, [month!, year!]),
        ]
      )
      .groupByRaw(`${searchPeriod}(created_at)`)
      .count('* as total')
      .orderByRaw(`${searchPeriod}(created_at) asc`)

    const activePaidClientsTotalQuery = Client.query()
      .whereHas('clientClasses', (builder) =>
        builder
          .whereHas('class', (builderClass) => builderClass.where('isPaid', true))
          .andWhere(
            'expiration_date',
            '>=',
            DateTime.now().minus({ months: 6 }).startOf('month').toISODate()!
          )
          .andWhere('is_canceled', false)
      )
      .count('* as total')

    const questionsTotalQuery = Question.query().count('* as total')

    const classesTotalQuery = Class.query().count('* as total')

    const mostSoldClasses = await Class.query()
      .select(Database.raw('classes.id, classes.name,count(class_clients.client_id) as total'))
      .innerJoin('class_clients', 'classes.id', 'class_clients.class_id')
      .groupBy('classes.id')
      .orderBy('total', 'desc')
      .limit(10)

    const [clientsTotal, clientsTotalMonth, questionsTotal, classesTotal, activePaidClientsTotal] =
      await Promise.all([
        clientsTotalQuery,
        clientsTotalMonthQuery,
        questionsTotalQuery,
        classesTotalQuery,
        activePaidClientsTotalQuery,
      ])
    const currentMonthDays = DateTime.local(year!, month!).daysInMonth
    const filteredDates: Array<{
      date: string
      total: number
    }> =
      year && !month
        ? months.map((month) => ({ date: month, total: 0 }))
        : [...Array(currentMonthDays)].map((_, i) => {
            const monthPadded = String(month).padStart(2, '0')
            const dayPadded = String(i + 1).padStart(2, '0')
            return {
              date: `${year}-${monthPadded}-${dayPadded}`,
              total: 0,
            }
          })

    const clientsTotalMapped = clientsTotalMonth.map((client) => ({
      date:
        year && !month
          ? months[client.$extras.createdAt - 1]
          : DateTime.fromJSDate(client.$extras.createdAt).toISODate(),
      total: client.$extras.total,
    }))

    const clientsTotalMonthResult =
      year || month
        ? filteredDates.map(
            (filteredDate) =>
              clientsTotalMapped.find((client) => client.date === filteredDate.date) || filteredDate
          )
        : clientsTotalMapped

    return response.ok({
      clientsTotalPerMonth: clientsTotalMonthResult,
      clientsTotal: clientsTotal[0].$extras.total,
      activePaidClientsTotal: activePaidClientsTotal[0].$extras.total,
      questionsTotal: questionsTotal[0].$extras.total,
      classesTotal: classesTotal[0].$extras.total,
      lastClients,
      yearInterval,
      mostSoldClasses: mostSoldClasses.map((classe) => ({
        id: classe.id,
        name: classe.name,
        total: classe.$extras.total,
      })),
    })
  }
}
