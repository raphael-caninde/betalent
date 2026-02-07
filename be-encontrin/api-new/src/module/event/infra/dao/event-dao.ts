import type { KyselyDb } from '@shared/database/database-plugin.js'
import type { Event } from '@shared/database/types.js'
import { type Insertable, type Updateable, sql } from 'kysely'
import { jsonArrayFrom } from 'kysely/helpers/postgres'

const ONE_KILOMETER = 1000
const FIFTY_KILOMETERS = 50000

const USE_SPHEROID = true

export class EventDao {
  constructor(private readonly db: KyselyDb) {}

  create(input: Insertable<Event>) {
    return this.db.insertInto('events').values(input).returningAll().executeTakeFirstOrThrow()
  }

  listAllFeatured() {
    return this.db
      .selectFrom('events')
      .select(['id', 'image'])
      .where('isFeatured', '=', true)
      .where('isActive', '=', true)
      .where('endDate', '>', new Date())
      .orderBy('createdAt', 'desc')
      .execute()
  }

  listAll({ userId, state, categoryId }: { userId: string; state?: string; categoryId?: string }) {
    return this.db
      .selectFrom('events')
      .leftJoin('checkInEvents', (join) =>
        join
          .onRef('checkInEvents.eventId', '=', 'events.id')
          .on('checkInEvents.userId', '=', userId),
      )
      .leftJoin('interestEvents', (join) =>
        join
          .onRef('interestEvents.eventId', '=', 'events.id')
          .on('interestEvents.userId', '=', userId),
      )
      .innerJoin('users', (join) => join.on('users.id', '=', userId))
      .select((eb) => [
        'events.id',
        'events.image',
        'events.title',
        'events.description',
        'events.startDate',
        'events.endDate',
        eb
          .case()
          .when('checkInEvents.userId', 'is not', null)
          .then(true)
          .else(false)
          .end()
          .as('isCheckedIn'),
        eb
          .case()
          .when('interestEvents.userId', 'is not', null)
          .then(true)
          .else(false)
          .end()
          .as('isInterested'),
        eb
          .selectFrom('checkInEvents')
          .whereRef('checkInEvents.eventId', '=', 'events.id')
          .innerJoin('users', 'users.id', 'checkInEvents.userId')
          .leftJoin('blockedUsers as blockedByUser', (join) =>
            join
              .onRef('blockedByUser.blockedId', '=', 'users.id')
              .on('blockedByUser.blockerId', '=', userId),
          )
          .leftJoin('blockedUsers as blockedByOther', (join) =>
            join
              .onRef('blockedByOther.blockerId', '=', 'users.id')
              .on('blockedByOther.blockedId', '=', userId),
          )
          .where('blockedByUser.blockedId', 'is', null)
          .where('blockedByOther.blockerId', 'is', null)
          .where('users.deletedAt', 'is', null)
          .$if(!state, (eb) =>
            eb.where(
              () =>
                sql`ST_DWithin(
                  ST_SetSRID(ST_MakePoint(users.longitude, users.latitude), 4326),
                  ST_SetSRID(ST_MakePoint(events.longitude, events.latitude), 4326),
                  ${FIFTY_KILOMETERS},
                  ${USE_SPHEROID}
                )`,
            ),
          )
          .select((eb) => [eb.fn.count('checkInEvents.userId').as('totalCheckIns')])
          .as('totalCheckIns'),
        eb
          .selectFrom('interestEvents')
          .whereRef('interestEvents.eventId', '=', 'events.id')
          .innerJoin('users', 'users.id', 'interestEvents.userId')
          .leftJoin('blockedUsers as blockedByUser', (join) =>
            join
              .onRef('blockedByUser.blockedId', '=', 'users.id')
              .on('blockedByUser.blockerId', '=', userId),
          )
          .leftJoin('blockedUsers as blockedByOther', (join) =>
            join
              .onRef('blockedByOther.blockerId', '=', 'users.id')
              .on('blockedByOther.blockedId', '=', userId),
          )
          .where('blockedByUser.blockedId', 'is', null)
          .where('blockedByOther.blockerId', 'is', null)
          .where('users.deletedAt', 'is', null)
          .select((eb) => [eb.fn.count('interestEvents.userId').as('totalInterested')])
          .as('totalInterested'),
        jsonArrayFrom(
          eb
            .selectFrom('checkInEvents')
            .whereRef('checkInEvents.eventId', '=', 'events.id')
            .innerJoin('users', 'users.id', 'checkInEvents.userId')
            .leftJoin('blockedUsers as blockedByUser', (join) =>
              join
                .onRef('blockedByUser.blockedId', '=', 'users.id')
                .on('blockedByUser.blockerId', '=', userId),
            )
            .leftJoin('blockedUsers as blockedByOther', (join) =>
              join
                .onRef('blockedByOther.blockerId', '=', 'users.id')
                .on('blockedByOther.blockedId', '=', userId),
            )
            .where('blockedByUser.blockedId', 'is', null)
            .where('blockedByOther.blockerId', 'is', null)
            .select('users.profilePicture')
            .where('users.profilePicture', 'is not', null)
            .where('users.deletedAt', 'is', null)
            .$if(!state, (eb) =>
              eb.where(
                () =>
                  sql`ST_DWithin(
                    ST_SetSRID(ST_MakePoint(users.longitude, users.latitude), 4326),
                    ST_SetSRID(ST_MakePoint(events.longitude, events.latitude), 4326),
                    ${FIFTY_KILOMETERS},
                    ${USE_SPHEROID}
                  )`,
              ),
            )
            .limit(5),
        ).as('checkInUsers'),
        jsonArrayFrom(
          eb
            .selectFrom('interestEvents')
            .whereRef('interestEvents.eventId', '=', 'events.id')
            .innerJoin('users', 'users.id', 'interestEvents.userId')
            .leftJoin('blockedUsers as blockedByUser', (join) =>
              join
                .onRef('blockedByUser.blockedId', '=', 'users.id')
                .on('blockedByUser.blockerId', '=', userId),
            )
            .leftJoin('blockedUsers as blockedByOther', (join) =>
              join
                .onRef('blockedByOther.blockerId', '=', 'users.id')
                .on('blockedByOther.blockedId', '=', userId),
            )
            .where('blockedByUser.blockedId', 'is', null)
            .where('blockedByOther.blockerId', 'is', null)
            .select('users.profilePicture')
            .where('users.profilePicture', 'is not', null)
            .where('users.deletedAt', 'is', null)
            .limit(5),
        ).as('interestedUsers'),
        sql<boolean>`ST_DWithin(
          ST_SetSRID(ST_MakePoint(users.longitude, users.latitude), 4326),
          ST_SetSRID(ST_MakePoint(events.longitude, events.latitude), 4326),
          ${FIFTY_KILOMETERS},
          ${USE_SPHEROID}
        )`.as('isUnderFiftyKilometers'),
      ])
      .where('events.isActive', '=', true)
      .where('events.endDate', '>', new Date())
      .where('users.deletedAt', 'is', null)
      .$if(!!state, (eb) => eb.where('events.state', 'ilike', `%${state!}%`))
      .$if(!state, (eb) =>
        eb.where(
          () =>
            sql`ST_DWithin(
              ST_SetSRID(ST_MakePoint(users.longitude, users.latitude), 4326),
              ST_SetSRID(ST_MakePoint(events.longitude, events.latitude), 4326),
              ${FIFTY_KILOMETERS},
              ${USE_SPHEROID}
            )`,
        ),
      )
      .$if(!!categoryId, (eb) => eb.where('events.categoryId', '=', categoryId!))
      .orderBy('events.createdAt', 'desc')
      .execute()
  }

  findById(id: string, userId: string) {
    return this.db
      .selectFrom('events')
      .where('events.id', '=', id)
      .leftJoin('checkInEvents', (join) =>
        join
          .onRef('checkInEvents.eventId', '=', 'events.id')
          .on('checkInEvents.userId', '=', userId),
      )
      .leftJoin('interestEvents', (join) =>
        join
          .onRef('interestEvents.eventId', '=', 'events.id')
          .on('interestEvents.userId', '=', userId),
      )
      .innerJoin('users', (join) => join.on('users.id', '=', userId))
      .select((eb) => [
        'events.id',
        'events.image',
        'events.title',
        'events.description',
        'events.latitude',
        'events.longitude',
        'events.address',
        'events.neighborhood',
        'events.city',
        'events.country',
        'events.postalCode',
        'events.startDate',
        'events.endDate',
        eb
          .case()
          .when('checkInEvents.userId', 'is not', null)
          .then(true)
          .else(false)
          .end()
          .as('isCheckedIn'),
        eb
          .case()
          .when('interestEvents.userId', 'is not', null)
          .then(true)
          .else(false)
          .end()
          .as('isInterested'),
        eb
          .selectFrom('checkInEvents')
          .whereRef('checkInEvents.eventId', '=', 'events.id')
          .innerJoin('users', 'users.id', 'checkInEvents.userId')
          .leftJoin('blockedUsers as blockedByUser', (join) =>
            join
              .onRef('blockedByUser.blockedId', '=', 'users.id')
              .on('blockedByUser.blockerId', '=', userId),
          )
          .leftJoin('blockedUsers as blockedByOther', (join) =>
            join
              .onRef('blockedByOther.blockerId', '=', 'users.id')
              .on('blockedByOther.blockedId', '=', userId),
          )
          .where('blockedByUser.blockedId', 'is', null)
          .where('blockedByOther.blockerId', 'is', null)
          .where('users.deletedAt', 'is', null)
          .where(
            () => sql`ST_DWithin(
              ST_SetSRID(ST_MakePoint(users.longitude, users.latitude), 4326),
              ST_SetSRID(ST_MakePoint(events.longitude, events.latitude), 4326),
              ${ONE_KILOMETER},
              ${USE_SPHEROID}
            )`,
          )
          .select((eb) => [eb.fn.count('checkInEvents.userId').as('totalCheckIns')])
          .as('totalCheckIns'),
        eb
          .selectFrom('interestEvents')
          .whereRef('interestEvents.eventId', '=', 'events.id')
          .innerJoin('users', 'users.id', 'interestEvents.userId')
          .leftJoin('blockedUsers as blockedByUser', (join) =>
            join
              .onRef('blockedByUser.blockedId', '=', 'users.id')
              .on('blockedByUser.blockerId', '=', userId),
          )
          .leftJoin('blockedUsers as blockedByOther', (join) =>
            join
              .onRef('blockedByOther.blockerId', '=', 'users.id')
              .on('blockedByOther.blockedId', '=', userId),
          )
          .where('blockedByUser.blockedId', 'is', null)
          .where('blockedByOther.blockerId', 'is', null)
          .where('users.deletedAt', 'is', null)
          .select((eb) => [eb.fn.count('interestEvents.userId').as('totalInterested')])
          .as('totalInterested'),
        jsonArrayFrom(
          eb
            .selectFrom('checkInEvents')
            .whereRef('checkInEvents.eventId', '=', 'events.id')
            .innerJoin('users', 'users.id', 'checkInEvents.userId')
            .leftJoin('blockedUsers as blockedByUser', (join) =>
              join
                .onRef('blockedByUser.blockedId', '=', 'users.id')
                .on('blockedByUser.blockerId', '=', userId),
            )
            .leftJoin('blockedUsers as blockedByOther', (join) =>
              join
                .onRef('blockedByOther.blockerId', '=', 'users.id')
                .on('blockedByOther.blockedId', '=', userId),
            )
            .where('blockedByUser.blockedId', 'is', null)
            .where('blockedByOther.blockerId', 'is', null)
            .select('users.profilePicture')
            .where('users.profilePicture', 'is not', null)
            .where('users.deletedAt', 'is', null)
            .limit(5),
        ).as('checkInUsers'),
        jsonArrayFrom(
          eb
            .selectFrom('checkInEvents')
            .whereRef('checkInEvents.eventId', '=', 'events.id')
            .innerJoin('users', 'users.id', 'checkInEvents.userId')
            .leftJoin('blockedUsers as blockedByUser', (join) =>
              join
                .onRef('blockedByUser.blockedId', '=', 'users.id')
                .on('blockedByUser.blockerId', '=', userId),
            )
            .leftJoin('blockedUsers as blockedByOther', (join) =>
              join
                .onRef('blockedByOther.blockerId', '=', 'users.id')
                .on('blockedByOther.blockedId', '=', userId),
            )
            .where(
              () => sql`ST_DWithin(
                ST_SetSRID(ST_MakePoint(users.longitude, users.latitude), 4326),
                ST_SetSRID(ST_MakePoint(events.longitude, events.latitude), 4326),
                ${ONE_KILOMETER},
                ${USE_SPHEROID}
              )`,
            )
            .where('blockedByUser.blockedId', 'is', null)
            .where('blockedByOther.blockerId', 'is', null)
            .select('users.profilePicture')
            .where('users.profilePicture', 'is not', null)
            .where('users.deletedAt', 'is', null)
            .limit(5),
        ).as('checkInUsersUnderOneKilometer'),
        jsonArrayFrom(
          eb
            .selectFrom('interestEvents')
            .whereRef('interestEvents.eventId', '=', 'events.id')
            .innerJoin('users', 'users.id', 'interestEvents.userId')
            .leftJoin('blockedUsers as blockedByUser', (join) =>
              join
                .onRef('blockedByUser.blockedId', '=', 'users.id')
                .on('blockedByUser.blockerId', '=', userId),
            )
            .leftJoin('blockedUsers as blockedByOther', (join) =>
              join
                .onRef('blockedByOther.blockerId', '=', 'users.id')
                .on('blockedByOther.blockedId', '=', userId),
            )
            .where('blockedByUser.blockedId', 'is', null)
            .where('blockedByOther.blockerId', 'is', null)
            .select('users.profilePicture')
            .where('users.profilePicture', 'is not', null)
            .where('users.deletedAt', 'is', null)
            .limit(5),
        ).as('interestedUsers'),
        sql<boolean>`ST_DWithin(
          ST_SetSRID(ST_MakePoint(users.longitude, users.latitude), 4326),
          ST_SetSRID(ST_MakePoint(events.longitude, events.latitude), 4326),
          ${ONE_KILOMETER},
          ${USE_SPHEROID}
        )`.as('isUnderOneKilometer'),
        sql<boolean>`ST_DWithin(
          ST_SetSRID(ST_MakePoint(users.longitude, users.latitude), 4326),
          ST_SetSRID(ST_MakePoint(events.longitude, events.latitude), 4326),
          ${FIFTY_KILOMETERS},
          ${USE_SPHEROID}
        )`.as('isUnderFiftyKilometers'),
      ])
      .where('users.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()
  }

  update(id: string, input: Updateable<Event>) {
    return this.db
      .updateTable('events')
      .set(input)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  delete(id: string) {
    return this.db.deleteFrom('events').where('id', '=', id).execute()
  }

  getInterestedUsers(eventId: string, userId: string) {
    return this.db
      .selectFrom('interestEvents')
      .innerJoin('users', 'users.id', 'interestEvents.userId')
      .leftJoin('blockedUsers as blockedByUser', (join) =>
        join
          .onRef('blockedByUser.blockedId', '=', 'users.id')
          .on('blockedByUser.blockerId', '=', userId),
      )
      .leftJoin('blockedUsers as blockedByOther', (join) =>
        join
          .onRef('blockedByOther.blockerId', '=', 'users.id')
          .on('blockedByOther.blockedId', '=', userId),
      )
      .select([
        'users.id',
        'users.firstName',
        'users.lastName',
        'users.profilePicture',
        'users.bio',
        'users.birthDate',
        'users.gender',
      ])
      .where('interestEvents.eventId', '=', eventId)
      .where('blockedByUser.blockedId', 'is', null)
      .where('blockedByOther.blockerId', 'is', null)
      .where('users.deletedAt', 'is', null)
      .execute()
  }

  addUserToInterested(eventId: string, userId: string) {
    return this.db
      .insertInto('interestEvents')
      .values({ eventId, userId })
      .onConflict((oc) => oc.doNothing())
      .execute()
  }

  getCheckInUsers(eventId: string, userId: string) {
    return this.db
      .selectFrom('checkInEvents')
      .innerJoin('users', 'users.id', 'checkInEvents.userId')
      .innerJoin('events', 'events.id', 'checkInEvents.eventId')
      .leftJoin('blockedUsers as blockedByUser', (join) =>
        join
          .onRef('blockedByUser.blockedId', '=', 'users.id')
          .on('blockedByUser.blockerId', '=', userId),
      )
      .leftJoin('blockedUsers as blockedByOther', (join) =>
        join
          .onRef('blockedByOther.blockerId', '=', 'users.id')
          .on('blockedByOther.blockedId', '=', userId),
      )
      .select([
        'users.id',
        'users.firstName',
        'users.lastName',
        'users.profilePicture',
        'users.bio',
        'users.birthDate',
        'users.gender',
      ])
      .where('checkInEvents.eventId', '=', eventId)
      .where('blockedByUser.blockedId', 'is', null)
      .where('blockedByOther.blockerId', 'is', null)
      .where('users.deletedAt', 'is', null)
      .where((eb) =>
        eb
          .case()
          .when(sql`events.start_date <= ${new Date()} and events.end_date >= ${new Date()}`)
          .then(
            sql`ST_DWithin(
              ST_SetSRID(ST_MakePoint(users.longitude, users.latitude), 4326),
              ST_SetSRID(ST_MakePoint(events.longitude, events.latitude), 4326),
              ${ONE_KILOMETER},
              ${USE_SPHEROID}
            )`.$castTo<boolean>(),
          )
          .else(true)
          .end(),
      )
      .execute()
  }

  addUserToCheckIn(eventId: string, userId: string) {
    return this.db
      .insertInto('checkInEvents')
      .values({ eventId, userId })
      .onConflict((oc) => oc.doNothing())
      .execute()
  }
}
