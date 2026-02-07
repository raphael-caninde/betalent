import type { StepRepository } from '../repository/step-repository'
import type { Step } from '../../core/models/step-model'
import { NotFoundError } from '~/server/errors'

export class StepService {
  constructor(private readonly repository: StepRepository) {}
  async getAll(): Promise<Step[]> {
    return await this.repository.getAll()
  }

  async getById(id: string): Promise<Step> {
    const step = await this.repository.getById(id)

    if (!step) {
      throw new NotFoundError('Step not found')
    }
    return step
  }
}
