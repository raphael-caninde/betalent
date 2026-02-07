import { CreateResourceError } from '~/server/errors'
import { getErrorMessage } from '~/server/errors/get-error-message'
import type { ServiceOrderEquipmentRepository } from '../repository/service-order-equipment-repository'
import type { NewServiceOrderEquipment } from '../../core/models/service-order-equipment-model'

export class ServiceOrderEquipmentService {
  constructor(private readonly repository: ServiceOrderEquipmentRepository) {}

  async createMany(serviceOrderEquipment: NewServiceOrderEquipment[]) {
    try {
      const newServiceOrderEquipment = await this.repository.createMany(serviceOrderEquipment)
      return newServiceOrderEquipment
    } catch (error) {
      throw new CreateResourceError(`Falha ao criar equipamento da Ordem de Serviço: ${getErrorMessage(error)}`)
    }
  }

  async deleteById(id: string) {
    try {
      await this.repository.deleteById(id)
    } catch (error) {
      throw new CreateResourceError(`Falha ao excluir equipamento da Ordem de Serviço: ${getErrorMessage(error)}`)
    }
  }
}
