export interface EmployeeDTO {
  name: string
  email: string
  registration: string
  companyId: string
  jobTitle: string
}

export interface UpdateEmployeeDTO extends EmployeeDTO {
  id: string
}
