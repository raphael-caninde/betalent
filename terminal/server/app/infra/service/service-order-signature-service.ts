import { CreateResourceError } from '~/server/errors'
import { getErrorMessage } from '~/server/errors/get-error-message'
import type { NewServiceOrderSignature } from '../../core/models/service-order-signature-model'
import type { ServiceOrderSignatureRepository } from '../repository/service-order-signature-repository'

export class ServiceOrderSignatureService {
  constructor(private readonly repository: ServiceOrderSignatureRepository) {}

  async create(serviceOrderSignature: NewServiceOrderSignature) {
    try {
      return await this.repository.create(serviceOrderSignature)
    } catch (error) {
      throw new CreateResourceError(`Failed to create Service Order signature: ${getErrorMessage(error)}`)
    }
  }
}
