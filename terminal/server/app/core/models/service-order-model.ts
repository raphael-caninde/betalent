import type { Insertable, Selectable, Updateable } from 'kysely'
import type { ServiceOrderTable } from '~/server/database/types'
import type { ServiceTypeEnum } from '~/server/types/enums/service-type-color.enum'
import type { CriticalLevelEnum } from '~/server/types/enums/critical-level.enum'
import type { ActivityClassificationEnum } from '~/server/types/enums/activity-classification-enum'

export type ServiceOrder = Selectable<ServiceOrderTable>
export type UpdateServiceOrder = Omit<
  Updateable<ServiceOrderTable>,
  'serviceType' | 'criticalLevel' | 'activityClassification' | 'risksInvolved'
> & {
  serviceType?: ServiceTypeEnum | string
  criticalLevel?: CriticalLevelEnum | string
  activityClassification?: ActivityClassificationEnum | string
  risksInvolved?: ServiceTypeEnum[]
}
export type NewServiceOrder = Omit<
  Insertable<ServiceOrderTable>,
  'serviceType' | 'criticalLevel' | 'activityClassification' | 'risksInvolved'
> & {
  serviceType: ServiceTypeEnum
  criticalLevel: CriticalLevelEnum
  activityClassification: ActivityClassificationEnum
  risksInvolved: ServiceTypeEnum[]
}
