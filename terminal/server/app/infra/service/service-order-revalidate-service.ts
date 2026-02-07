import { CreateResourceError } from '~/server/errors'
import { getErrorMessage } from '~/server/errors/get-error-message'
import type { ServiceOrderRevalidateRepository } from '../repository/service-order-revalidate-repository'
import type { NewServiceOrderRevalidate } from '../../core/models/service-order-revalidate-model'

export class ServiceOrderRevalidateService {
  constructor(private readonly repository: ServiceOrderRevalidateRepository) {}

  async create(data: NewServiceOrderRevalidate) {
    try {
      return await this.repository.create(data)
    } catch (error) {
      throw new CreateResourceError(`Failed to revalidate Service Order: ${getErrorMessage(error)}`)
    }
  }
}
