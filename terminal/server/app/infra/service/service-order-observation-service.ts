import { NotFoundError, UpdateResourceError } from '~/server/errors'
import type { ServiceOrderObservationRepository } from '../repository/service-order-observation-repository'
import type {
  ServiceOrderObservation,
  NewServiceOrderObservation,
  UpdateServiceOrderObservation,
} from '../../core/models/service-order-observation-model'
import { getErrorMessage } from '~/server/errors/get-error-message'

export class ServiceOrderObservationService {
  constructor(private readonly repository: ServiceOrderObservationRepository) {}

  async update(params: { id: string; updateObservation: UpdateServiceOrderObservation }) {
    const { id, updateObservation } = params
    try {
      return await this.repository.update(id, updateObservation)
    } catch (error) {
      throw new UpdateResourceError(`Error updating observation: ${getErrorMessage(error)}`)
    }
  }

  async delete(id: string) {
    return await this.repository.delete(id)
  }

  async getById(id: string): Promise<ServiceOrderObservation> {
    const observation = await this.repository.getById(id)

    if (!observation) {
      throw new NotFoundError('Observation not found')
    }

    return observation
  }
}
