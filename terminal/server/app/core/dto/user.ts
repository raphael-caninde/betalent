export interface UserDTO {
  email: string
  name: string
  roleId: string
  employeeId?: string
}

export interface UpdateUserDTO extends UserDTO {
  id: string
}
