import { z } from 'zod/v4'
import type { ServiceOrder } from '~/server/app/core/models/service-order-model'
import { handleError } from '~/server/errors/handleError'
import { ActivityClassificationEnum } from '~/server/types/enums/activity-classification-enum'
import { CriticalLevelEnum } from '~/server/types/enums/critical-level.enum'
import { ServiceOrderStatusEnum } from '~/server/types/enums/service-order-status.enum'
import { ServiceTypeEnum } from '~/server/types/enums/service-type-color.enum'

export default defineEventHandler<Promise<{ data: ServiceOrder[] }>>(async (event) => {
  const { services } = useCoreModule()
  const param = await getValidatedRouterParams(event, z.object({ 'slug-workspace': z.string() }).parse)
  const query = getQuery(event)

  const startDate = query.start ? new Date(query.start as string) : undefined
  const endDate = query.end ? new Date(query.end as string) : undefined
  const areaId = query.area as string | undefined
  let code = query.code as string | undefined
  const number = query.pt as number | undefined
  const os = query.os as string | undefined 
  const createdBy = query.responsible as string | undefined
  const stepId = query.step as string | undefined
  const primaryRequesterId = query.primary as string | undefined
  const secondaryRequesterId = query.secondary as string | undefined
  const status = query.status as ServiceOrderStatusEnum | undefined
  const criticalLevel = query.level as CriticalLevelEnum | undefined
  const serviceType = query.type as ServiceTypeEnum | undefined
  const activityClassification = query.classification as string | undefined
  const queryPage = query.page
  const queryLimit = query.limit

  let companyIds = query.companies as string [] | undefined
  let risksInvolved = query.risks as string[]| undefined

  if (query.risks) {
    risksInvolved = Array.isArray(query.risks) ? query.risks.map(String) : (query.risks as string).split(',').map((c) => c.trim())
  }

  if (query.companies) {
    companyIds = Array.isArray(query.companies) ? query.companies.map(String) : (query.companies as string).split(',').map((c) => c.trim())
  }


  if (status && !Object.values(ServiceOrderStatusEnum).includes(status as ServiceOrderStatusEnum)) {
    throw handleError(
      new Error(`Invalid status value. Accepted values are: ${Object.values(ServiceOrderStatusEnum).join(', ')}`),
    )
  }

  if (criticalLevel && !Object.values(CriticalLevelEnum).includes(criticalLevel as CriticalLevelEnum)) {
    throw handleError(
      new Error(`Invalid Critical Level value. Accepted values are: ${Object.values(CriticalLevelEnum).join(', ')}`),
    )
  }

  if (serviceType && !Object.values(ServiceTypeEnum).includes(serviceType as ServiceTypeEnum)) {
    const allowedTypes = [ServiceTypeEnum.A_QUENTE, ServiceTypeEnum.A_FRIO]
    if (!allowedTypes.includes(serviceType as ServiceTypeEnum)) {
      throw handleError(new Error(`Invalid Service Type value. Accepted values are: ${allowedTypes.join(', ')}`))
    }
  }

  if (
    activityClassification &&
    !Object.values(ActivityClassificationEnum).includes(activityClassification as ActivityClassificationEnum)
  ) {
    throw handleError(
      new Error(
        `Invalid Activity Classification value. Accepted values are: ${Object.values(ActivityClassificationEnum).join(', ')}`,
      ),
    )
  }


  try {
    const workspace = await services.workspace.getBySlug(param['slug-workspace'])
    const { data, total, page, limit, totalPages } = await services.serviceOrder.getServiceOrders({
      workspaceId: workspace.id,
      status,
      criticalLevel,
      serviceType,
      activityClassification,
      startDate,
      endDate,
      areaId,
      companyIds,
      primaryRequesterId,
      secondaryRequesterId,
      createdBy,
      stepId,
      page: queryPage ? Number(queryPage) : undefined,
      limit: queryLimit ? Number(queryLimit) : undefined,
      risksInvolved,
      code,
      os,
      number
    })

    return { data, total, page, limit, totalPages }
  } catch (err) {
    throw handleError(err)
  }
})
