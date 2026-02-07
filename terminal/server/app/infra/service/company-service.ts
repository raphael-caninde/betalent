import { AlreadyExistsError, NotFoundError, UpdateResourceError } from '~/server/errors'
import type { CompanyRepository } from '../repository/company-repository'
import type { Company, NewCompany, UpdateCompany } from '../../core/models/company-model'
import { getErrorMessage } from '~/server/errors/get-error-message'

export class CompanyService {
  constructor(private readonly repository: CompanyRepository) {}

  async create(company: NewCompany) {
    const existing = await this.repository.getByCNPJ(company.cnpj ?? null)
    if (existing) {
      throw new AlreadyExistsError('Company with this CNPJ already exists')
    }
    return await this.repository.create(company)
  }

  async update(param: { id: string; company: UpdateCompany }) {
    const { id, company } = param
    try {
      return await this.repository.update(id, company)
    } catch (error) {
      throw new UpdateResourceError(`Error updating company: ${getErrorMessage(error)}`)
    }
  }

  async delete(id: string) {
    return await this.repository.delete(id)
  }

  async getAll(query: {
    page?: number
    limit?: number
    name?: string
    email?: string
    phone?: string
    cnpj?: string
    workspaceId: string
  }) {
    return await this.repository.getAll(query)
  }

  async getById(id: string): Promise<Company> {
    const company = await this.repository.getById(id)

    if (!company) {
      throw new NotFoundError('Company not found')
    }

    return company
  }
}
