import { DeleteResourceError, NotFoundError, UpdateResourceError } from '~/server/errors'

import { getErrorMessage } from '~/server/errors/get-error-message'
import type {
  ServiceOrderConfinedSpace,
  UpdateServiceOrderConfinedSpace,
} from '../../core/models/service-order-confined-space'
import type { ServiceOrderConfinedSpaceRepository } from '../repository/service-order-confined-space-repository'

export class ServiceOrderConfinedSpaceService {
  constructor(private readonly repository: ServiceOrderConfinedSpaceRepository) {}

  async update(params: { id: string; updateconfinedSpace: UpdateServiceOrderConfinedSpace; changedByUserId: string }) {
    const { id, updateconfinedSpace, changedByUserId } = params
    try {
      return await this.repository.update({ id, data: updateconfinedSpace, changedByUserId })
    } catch (error) {
      throw new UpdateResourceError(`Error updating service order: ${getErrorMessage(error)}`)
    }
  }

  async delete(params: { id: string; changedByUserId: string }) {
    const { id, changedByUserId } = params
    try {
      return await this.repository.delete({ id, changedByUserId })
    } catch (error) {
      throw new DeleteResourceError(`Error deleting service order: ${getErrorMessage(error)}`)
    }
  }

  async getConfinedSpace(params: { id?: string; serviceOrderId?: string }): Promise<ServiceOrderConfinedSpace> {
    const { id, serviceOrderId } = params
    try {
      return await this.repository.getConfinedSpace({ id, serviceOrderId })
    } catch (error) {
      throw new NotFoundError('Confined space not found')
    }
  }
}
