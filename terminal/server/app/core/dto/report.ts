import type { CriticalLevelEnum } from '~/server/types/enums/critical-level.enum'
import type { ReportEnum } from '~/server/types/enums/report-enum'
import type { ServiceOrderStatusEnum } from '~/server/types/enums/service-order-status.enum'

/**
 * @property referenceId - ID de referência do relatório. O significado e uso deste campo dependem do tipo de relatório especificado em `types`.
 */
export interface ReportDTO {
  types: ReportEnum
  status?: ServiceOrderStatusEnum
  startDate?: Date
  endDate?: Date
  page?: number
  limit?: number
  referenceId?: string
  criticalLevel?: CriticalLevelEnum
  workspaceId: string
}
