import { AlreadyExistsError, DeleteResourceError, NotFoundError, UpdateResourceError } from '~/server/errors'
import { getErrorMessage } from '~/server/errors/get-error-message'
import type { Employee, NewEmployee, UpdateEmployee } from '../../core/models/employee-model'
import type { EmployeeRepository } from '../repository/employee-repository'

export class EmployeeService {
  constructor(private readonly repository: EmployeeRepository) {}

  async create(employee: NewEmployee) {
    try {
      const existing = await this.repository.getByRegistration(employee.registration)

      if (existing && existing.deletedAt === null) {
        throw new AlreadyExistsError('Já existe um funcionário com esta matrícula')
      }

      if (existing) {
        return await this.repository.update(existing.id, { deletedAt: null, ...employee })
      }

      return await this.repository.create(employee)
    } catch (error) {
      throw new AlreadyExistsError(`Falha ao criar Funcionário: ${getErrorMessage(error)}`)
    }
  }

  async update(params: { id: string; employe: UpdateEmployee }) {
    const { id, employe } = params
    try {
      return await this.repository.update(id, employe)
    } catch (error) {
      throw new UpdateResourceError(`Failed to update Employee: ${getErrorMessage(error)}`)
    }
  }

  async delete(id: string) {
    try {
      return await this.repository.delete(id)
    } catch (error) {
      return new DeleteResourceError(`Failed to delete Employee: ${getErrorMessage(error)}`)
    }
  }

  async getAll(params: {
    workspaceId: string
    page?: number
    limit?: number
    name?: string
    registration?: string
    email?: string
  }) {
    return await this.repository.getAll(params)
  }

  async getById(id: string): Promise<Employee> {
    const employe = await this.repository.getById(id)

    if (!employe) {
      throw new NotFoundError(`Funcionário não encontrado: ${id}`)
    }
    return employe
  }

  async getByEmail(email: string): Promise<Employee | undefined> {
    const employee = await this.repository.getByEmail(email)
    return employee
  }

  async validateDocument(employeeId: string): Promise<boolean> {
    const existing = await this.repository.getValidDocument(employeeId)
    return !!existing
  }
}
