export interface EquipmentDTO {
  name: string
  code?: string
  areaId: string
}

export interface UpdateEquipmentDTO extends EquipmentDTO {
  id: string
}
