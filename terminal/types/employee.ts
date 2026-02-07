import type { Company } from './company'

export interface Employee {
  id: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  companyId: string
  name: string
  email: string
  registration: string
  jobTitle: string
  company?: Company
}

export interface CreateEmployeePayload {
  name: string
  email: string
  registration: string
  jobTitle: string
  companyId: string
}

export type UpdateEmployeePayload = Partial<CreateEmployeePayload>

interface ApiResponse<T> {
  data: T
  statusCode: number
}

export type ApiEmployeesListResponse = ApiResponse<Employee[]>

export type ApiSingleEmployeeResponse = ApiResponse<Employee>

export type ApiCreateEmployeeResponse = ApiResponse<{
  employee: Employee
}>

export interface ApiDeleteResponse {
  message: string
  statusCode: number
}
