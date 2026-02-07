import { AlreadyExistsError, NotFoundError, UpdateResourceError } from '~/server/errors'
import type { DocumentTypeRepository } from '../repository/document-type-repository'
import { getErrorMessage } from '~/server/errors/get-error-message'
import type { DocumentType, NewDocumentType, UpdateDocumentType } from '../../core/models/document-type.model'

export class DocumentTypeService {
  constructor(private readonly repository: DocumentTypeRepository) {}

  async create(documentType: NewDocumentType) {
    const existing = await this.repository.getByName(documentType.name)
    if (existing) {
      throw new AlreadyExistsError('Document type with this name already exists')
    }

    return await this.repository.create(documentType)
  }

  async update(params: { id: string; updateDocumentType: UpdateDocumentType }) {
    const { id, updateDocumentType } = params
    try {
      return await this.repository.update(id, updateDocumentType)
    } catch (error) {
      throw new UpdateResourceError(`Error updating document type: ${getErrorMessage(error)}`)
    }
  }

  async delete(id: string) {
    return await this.repository.delete(id)
  }

  async getAll(): Promise<DocumentType[]> {
    return await this.repository.getAll()
  }

  async getById(id: string): Promise<DocumentType> {
    const documentType = await this.repository.getById(id)

    if (!documentType) {
      throw new NotFoundError('Document type not found')
    }

    return documentType
  }
}
