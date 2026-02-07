import { ServiceTypeColorHex } from '../types/enums/service-type-color.enum'
import type { ServiceTypeEnum } from '../types/enums/service-type-color.enum'

export type ServiceTypeColor = { serviceType: ServiceTypeEnum; color: string }

export function buildColors(serviceTypes: ServiceTypeEnum[]): string {
  return JSON.stringify(
    serviceTypes.map((serviceType) => ({
      serviceType,
      color: ServiceTypeColorHex[serviceType],
    })),
  )
}

export function setColorIfNotExists(colors: ServiceTypeColor[], serviceType: ServiceTypeEnum): ServiceTypeColor[] {
  const exists = colors.some((item) => item.serviceType === serviceType)
  if (!exists) {
    colors.push({
      serviceType,
      color: ServiceTypeColorHex[serviceType],
    })
  }
  return colors
}
