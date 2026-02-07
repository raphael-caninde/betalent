import { storage } from '@shared/infra/storage.js'
import type { EventDao } from '../../infra/dao/event-dao.js'

export class EventService {
  constructor(private dao: EventDao) {}

  async findById(id: string, userId: string) {
    const event = await this.dao.findById(id, userId)
    if (!event) {
      throw new Error('Event not found')
    }

    const eventIsHappening = event.startDate <= new Date() && event.endDate >= new Date()

    return {
      ...event,
      latitude: Number(event.latitude),
      longitude: Number(event.longitude),
      totalCheckIns: Number(event.totalCheckIns),
      totalInterested: Number(event.totalInterested),
      checkInUsers: (eventIsHappening
        ? event.checkInUsersUnderOneKilometer
        : event.checkInUsers
      ).map((user) => ({
        profilePicture: storage.user.getSignedUrl(user.profilePicture),
      })),
      interestedUsers: event.interestedUsers.map((user) => ({
        profilePicture: storage.user.getSignedUrl(user.profilePicture),
      })),
      isHappening: eventIsHappening,
      image: storage.event.getSignedUrl(event.image),
    }
  }

  async getAllFeatured() {
    const events = await this.dao.listAllFeatured()
    return events
  }

  async getAll(input: { userId: string; state?: string; categoryId?: string }) {
    const events = await this.dao.listAll(input)
    return events.map((event) => ({
      ...event,
      totalCheckIns: Number(event.totalCheckIns),
      totalInterested: Number(event.totalInterested),
      checkInUsers: event.checkInUsers.map((user) => ({
        profilePicture: storage.user.getSignedUrl(user.profilePicture),
      })),
      interestedUsers: event.interestedUsers.map((user) => ({
        profilePicture: storage.user.getSignedUrl(user.profilePicture),
      })),
      isHappening: event.startDate <= new Date() && event.endDate >= new Date(),
      image: storage.event.getSignedUrl(event.image),
    }))
  }

  async getInterestedUsers(eventId: string, userId: string) {
    const users = await this.dao.getInterestedUsers(eventId, userId)
    return users.map((user) => ({
      ...user,
      profilePicture: storage.user.getSignedUrl(user.profilePicture),
    }))
  }

  async addUserToInterested(eventId: string, userId: string) {
    return this.dao.addUserToInterested(eventId, userId)
  }

  async getCheckInUsers(eventId: string, userId: string) {
    const users = await this.dao.getCheckInUsers(eventId, userId)
    return users.map((user) => ({
      ...user,
      profilePicture: storage.user.getSignedUrl(user.profilePicture),
    }))
  }

  async addUserToCheckIn(eventId: string, userId: string) {
    return this.dao.addUserToCheckIn(eventId, userId)
  }
}
