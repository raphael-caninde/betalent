import type { EventDao } from '@module/admin/infra/dao/event-dao.js'
import type { InternalPaginateSchema } from '@shared/database/database-plugin.js'
import type { Event } from '@shared/database/types.js'
import { storage } from '@shared/infra/storage.js'
import type { Insertable, Updateable } from 'kysely'

export class EventService {
  constructor(private dao: EventDao) {}

  async listAll(
    paginate: InternalPaginateSchema & {
      search?: string
    },
  ) {
    const events = await this.dao.listAll(paginate)
    return events.map((event) => ({
      ...event,
      latitude: Number(event.latitude),
      longitude: Number(event.longitude),
      image: storage.event.getSignedUrl(event.image),
    }))
  }

  async create(input: Insertable<Event>) {
    const event = await this.dao.create(input)
    return {
      ...event,
      latitude: Number(event.latitude),
      longitude: Number(event.longitude),
    }
  }

  async findById(id: string) {
    const event = await this.dao.findById(id)
    return {
      ...event,
      latitude: Number(event.latitude),
      longitude: Number(event.longitude),
      image: storage.event.getSignedUrl(event.image),
    }
  }

  async update(id: string, input: Updateable<Event>) {
    const event = await this.dao.update(id, input)
    return {
      ...event,
      latitude: Number(event.latitude),
      longitude: Number(event.longitude),
    }
  }

  async delete(id: string) {
    return this.dao.delete(id)
  }
}
