import type { ActivityClassificationEnum } from '~/server/types/enums/activity-classification-enum'
import type { CriticalLevelEnum } from '~/server/types/enums/critical-level.enum'
import type { ServiceTypeEnum } from '~/server/types/enums/service-type-color.enum'

export interface ServiceOrderDTO {
  areaId: string
  serviceType: ServiceTypeEnum
  code: string
  workShift: string
  numberOfPeople: number
  companies: string[]
  criticalLevel: CriticalLevelEnum
  description: string
  primaryRequesterId: string
  secondaryRequesterId: string
  expectedStartDate: Date
  expectedEndDate: Date
  longitude: number
  latitude: number
  workspaceId: string
  activityClassification: ActivityClassificationEnum
  risksInvolved: ServiceTypeEnum[]
}

export interface UpdateServiceOrderDTO extends ServiceOrderDTO {
  id: string
}

export interface ServiceColorDTO {
  serviceType: ServiceTypeEnum
  color: string
}

export interface ApprovedServiceOrderStepDTO {
  serviceOrderId: string
  approvedBy: string
}

export interface RejectServiceOrderStepDTO {
  serviceOrderId: string
  rejectedBy: string
  reason: string
}

export interface ServiceOrderRevalidateDTO {
  serviceOrderId: string
  employeeId: string
  signatureUrl: string
  revalidateAt: Date
}
