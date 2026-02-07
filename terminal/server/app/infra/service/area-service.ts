import { AlreadyExistsError, NotFoundError, UpdateResourceError } from '~/server/errors'
import type { AreaRepository } from '../repository/area-repository'
import type { Area, NewArea, UpdateArea } from '../../core/models/area-model'
import { getErrorMessage } from '~/server/errors/get-error-message'

export class AreaService {
  constructor(private readonly repository: AreaRepository) {}

  async create(area: NewArea) {
    const existing = await this.repository.getByName(area.name, area.workspaceId)
    if (existing) {
      throw new AlreadyExistsError(`Já existe uma área com o nome "${area.name}" neste workspace`)
    }

    return await this.repository.create(area)
  }

  async update(params: { id: string; updateArea: UpdateArea }) {
    const { id, updateArea } = params
    try {
      return await this.repository.update(id, updateArea)
    } catch (error) {
      throw new UpdateResourceError(`Erro ao atualizar área: ${getErrorMessage(error)}`)
    }
  }

  async delete(id: string) {
    return await this.repository.delete(id)
  }

  async getAll(params: { workspaceId: string; page?: number; limit?: number; name?: string }) {
    const { workspaceId, page, limit, name } = params
    return await this.repository.getAll({ workspaceId, page, limit, name })
  }
  async getById(id: string): Promise<Area> {
    const area = await this.repository.getById(id)

    if (!area) {
      throw new NotFoundError('Área não encontrada')
    }

    return area
  }
}
