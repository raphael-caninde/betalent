import type { EquipmentRepository } from '../repository/equipment-repository'
import type { NewEquipment, Equipment, UpdateEquipment } from '../../core/models/equipment-model'
import { AlreadyExistsError, DeleteResourceError, NotFoundError, UpdateResourceError } from '~/server/errors'
import { getErrorMessage } from '~/server/errors/get-error-message'

export class EquipmentService {
  constructor(private readonly repository: EquipmentRepository) {}

  async create(params: { equipment: NewEquipment; islote: boolean }): Promise<Equipment> {
    const { equipment, islote } = params
    try {
      const existing = await this.repository.getByCodeAndWorkspaceId(equipment.code ?? null, equipment.workspaceId)

      if (existing && existing.deletedAt === null) {
        if (islote) {
          return `Já existe um equipamento com este código (${existing.code}) neste terminal` as unknown as Equipment
        }
        throw new AlreadyExistsError('Já existe um equipamento com este código neste terminal')
      }

      if (existing) {
        const updateData = {
          name: equipment.name,
          code: equipment.code ?? undefined,
          workspaceId: equipment.workspaceId,
          deletedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        return await this.repository.update(existing.id, updateData)
      }

      return await this.repository.create({ equipment })
    } catch (error) {
      throw new AlreadyExistsError(`Falha ao criar: ${getErrorMessage(error)}`)
    }
  }

  async update(params: { id: string; equipment: UpdateEquipment; slug: string }) {
    const { id, equipment, slug } = params
    try {
      const exists = await this.repository.existsOtherEquipmentWithCodeInWorkspace(equipment.code as string, slug, id)

      if (exists) {
        throw new AlreadyExistsError('Já existe um equipamento com este código neste terminal')
      }

      return await this.repository.update(id, equipment)
    } catch (error) {
      throw new UpdateResourceError(`Falha ao atualizar: ${getErrorMessage(error)}`)
    }
  }

  async delete(id: string) {
    const existing = await this.repository.getById(id)

    if (!existing) {
      throw new DeleteResourceError('Equipamento não encontrado')
    }

    try {
      return await this.repository.delete(id)
    } catch (error) {
      return new DeleteResourceError(`Falha ao deletar: ${getErrorMessage(error)}`)
    }
  }

  async getAll(params: { workspaceId: string; name?: string; limit?: number; page?: number; code?: string }) {
    const { workspaceId, name, limit, page, code } = params
    return await this.repository.getAll({ workspaceId, name, limit, page, code })
  }

  async getById(id: string): Promise<Equipment> {
    const equipment = await this.repository.getById(id)

    if (!equipment) {
      throw new NotFoundError(`Equipamento não encontrado: ${id}`)
    }
    return equipment
  }
}
