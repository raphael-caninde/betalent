export interface ConfinedSpaceDTO {
  name: string
  tag?: string
}

export interface UpdateConfinedSpaceDTO extends ConfinedSpaceDTO {
  id: string
}
