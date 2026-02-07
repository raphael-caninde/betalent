import { CreateResourceError } from '~/server/errors'
import { getErrorMessage } from '~/server/errors/get-error-message'
import type { ServiceOrderTeamRepository } from '../repository/service-order-team-repository'
import type { NewServiceOrderTeam } from '../../core/models/service-order-team-model'

export class ServiceOrderTeamService {
  constructor(private readonly repository: ServiceOrderTeamRepository) {}

  async createMany(serviceOrderTeam: NewServiceOrderTeam[]) {
    try {
      const newServiceOrderTeam = await this.repository.createMany(serviceOrderTeam)
      return newServiceOrderTeam
    } catch (error) {
      throw new CreateResourceError(`Failed to create Service Order team: ${getErrorMessage(error)}`)
    }
  }

  async removeEmployeeFromTeam(serviceOrderId: string, employeeId: string) {
    try {
      await this.repository.removeEmployeeFromTeam(serviceOrderId, employeeId)
      return { success: true }
    } catch (error) {
      throw new CreateResourceError(`Failed to remove employee from Service Order team: ${getErrorMessage(error)}`)
    }
  }
}
