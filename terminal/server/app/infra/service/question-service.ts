import { NotFoundError } from '~/server/errors'
import type { Question } from '../../core/models/question-model'
import type { QuestionRepository } from '../repository/question-repository'

export class QuestionService {
  constructor(private readonly repository: QuestionRepository) {}

  async getByServiceType(serviceType: string): Promise<Question[]> {
    return await this.repository.getByServiceType(serviceType)
  }

  async getById(id: string): Promise<Question> {
    const question = await this.repository.getById(id)
    if (!question) {
      throw new NotFoundError(`Question not found: ${id}`)
    }
    return question
  }
}
