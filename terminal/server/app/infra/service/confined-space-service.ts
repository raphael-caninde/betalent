import { NotFoundError, UpdateResourceError } from '~/server/errors'
import type { ConfinedSpaceRepository } from '../repository/confined-space-repository'
import type { ConfinedSpace, NewConfinedSpace, UpdateConfinedSpace } from '../../core/models/confined-space-model'
import { getErrorMessage } from '~/server/errors/get-error-message'

export class ConfinedSpaceService {
  constructor(private readonly repository: ConfinedSpaceRepository) {}

  async create(confinedSpace: NewConfinedSpace) {
    return await this.repository.create(confinedSpace)
  }

  async update(param: { id: string; confinedSpace: UpdateConfinedSpace }) {
    const { id, confinedSpace } = param
    try {
      return await this.repository.update(id, confinedSpace)
    } catch (error) {
      throw new UpdateResourceError(`Error updating confined space: ${getErrorMessage(error)}`)
    }
  }

  async delete(id: string) {
    return await this.repository.delete(id)
  }

  async getAll(params: { page?: number; limit?: number; name?: string; workspaceId: string; tag?: string }) {
    return await this.repository.getAll(params)
  }

  async getById(id: string): Promise<ConfinedSpace> {
    const confinedSpace = await this.repository.getById(id)

    if (!confinedSpace) {
      throw new NotFoundError('Confined space not found')
    }

    return confinedSpace
  }
}
