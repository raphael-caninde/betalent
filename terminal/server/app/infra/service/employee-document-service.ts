import { AlreadyExistsError, NotFoundError, UpdateResourceError } from '~/server/errors'
import type { EmployeeDocumentRepository } from '../repository/employee-document-repository'
import { getErrorMessage } from '~/server/errors/get-error-message'
import type {
  EmployeeDocument,
  NewEmployeeDocument,
  UpdateEmployeeDocument,
} from '../../core/models/employee-document.model'

export class EmployeeDocumentService {
  constructor(private readonly repository: EmployeeDocumentRepository) {}

  async create(employeeDocument: NewEmployeeDocument) {
    try {
      return await this.repository.create(employeeDocument)
    } catch (error) {
      throw new AlreadyExistsError(`Failed to create employee documents: ${getErrorMessage(error)}`)
    }
  }

  async update(params: { id: string; updateDocument: UpdateEmployeeDocument }) {
    const { id, updateDocument } = params
    try {
      return await this.repository.update(id, updateDocument)
    } catch (error) {
      throw new UpdateResourceError(`Error updating employee document: ${getErrorMessage(error)}`)
    }
  }

  async delete(id: string) {
    return await this.repository.delete(id)
  }

  async getById(id: string): Promise<EmployeeDocument> {
    const document = await this.repository.getById(id)

    if (!document) {
      throw new NotFoundError('Employee document not found')
    }

    return document
  }

  async getAllByEmployeeId(employeeId: string): Promise<EmployeeDocument[]> {
    return await this.repository.getAllByEmployeeId(employeeId)
  }
}
