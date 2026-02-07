import type { initDatabase } from '~/server/database/database'
import type { NewServiceOrderTeam } from '../../core/models/service-order-team-model'

export class ServiceOrderTeamRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async createMany(serviceOrderTeams: NewServiceOrderTeam[]) {
    return await this.db.insertInto('serviceOrderTeams').values(serviceOrderTeams).returningAll().execute()
  }

  async removeEmployeeFromTeam(serviceOrderId: string, employeeId: string) {
    return await this.db
      .deleteFrom('serviceOrderTeams')
      .where('serviceOrderId', '=', serviceOrderId)
      .where('employeeId', '=', employeeId)
      .execute()
  }
}
