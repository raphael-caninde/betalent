import type { ServiceTypeEnum } from '~/server/types/enums/service-type-color.enum'

export interface ObservationDTO {
  serviceOrderId: ServiceTypeEnum
  description: string
}

export interface UpdateObservationDTO {
  description: string
}
