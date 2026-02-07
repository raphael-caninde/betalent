import { ManyToMany } from '@ioc:Adonis/Lucid/Orm'
import Class from 'App/Models/Class'
import Client from 'App/Models/Client'
import RankingTracking from 'App/Models/RankingTracking'
import { DateTime } from 'luxon'

export async function hasClientPaidClasses(client: Client): Promise<boolean> {
  if (!client.classes) {
    const clientClasses = await client
      .related('classes')
      .query()
      .where('expiration_date', '>', new Date())
      .where('is_canceled', false)
      .pivotColumns(['expiration_date'])

    client.classes = clientClasses as ManyToMany<typeof Class>
  }
  const paidClasses = client.classes?.filter((_class) => Number(_class.isPaid) === 1) || []
  const hasPaidClasses = paidClasses.length !== 0

  return hasPaidClasses
}

export async function hasClientPaidClassesAuth(client: Client): Promise<boolean> {
  const clientClasses = await client
    .related('classes')
    .query()
    .where('expiration_date', '>', new Date())
    .where('is_canceled', false)
    .pivotColumns(['expiration_date'])

  client.classes = clientClasses as ManyToMany<typeof Class>

  const paidClasses = client.classes?.filter((_class) => Number(_class.isPaid) === 1) || []
  const hasPaidClasses = paidClasses.length !== 0

  return hasPaidClasses
}

export function freeDaysLeft(freeAccess: DateTime): number {
  const todayDate = DateTime.now()
  const diffBetweenTodayAndFreeAccess = freeAccess.diff(todayDate, 'days').toObject().days

  const freeDays = Math.ceil(7 + Number(diffBetweenTodayAndFreeAccess))

  return freeDays
}

export function hasExpired(freeAccess: DateTime): boolean {
  const freeDays = freeDaysLeft(freeAccess)

  return freeDays <= 0
}

export async function getDailyQuestions(id: string): Promise<number> {
  const lastRankingTracking = await RankingTracking.query({ connection: 'clientsPriority' })
    .where('client_id', id)
    .where('created_at', '>=', DateTime.now().toFormat('yyyy-MM-dd'))
    .orderBy('created_at', 'desc')
    .first()

  if (!lastRankingTracking) {
    return 0
  }

  const { total } = lastRankingTracking

  return total
}
