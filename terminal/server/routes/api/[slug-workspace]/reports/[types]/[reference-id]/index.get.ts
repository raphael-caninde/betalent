import { z } from 'zod/v4'
import type { ServiceOrder } from '~/server/app/core/models/service-order-model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { CriticalLevelEnum } from '~/server/types/enums/critical-level.enum'
import { ReportEnum } from '~/server/types/enums/report-enum'
import { ServiceOrderStatusEnum } from '~/server/types/enums/service-order-status.enum'

export default defineEventHandler<Promise<{ data: ServiceOrder[] }>>(async (event) => {
  await requireAuth(event)
  const { services } = useCoreModule()
  const params = await getValidatedRouterParams(
    event,
    z.object({
      types: z.nativeEnum(ReportEnum),
      'reference-id': z.string(),
      'slug-workspace': z.string(),
    }).parse,
  )

  const query = getQuery(event)
  const start = query.start ? new Date(query.start as string) : undefined
  const end = query.end ? new Date(query.end as string) : undefined
  const status = query.status as ServiceOrderStatusEnum | undefined
  const criticalLevel = query.level as CriticalLevelEnum | undefined
  const slug = params['slug-workspace']

  const workspace = await services.workspace.getBySlug(slug)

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

  try {
    await authorize(event, crudAbility, event.context.auth.role)

    const result = await services.serviceOrder.getReports({
      types: params.types,
      status: status,
      startDate: start,
      endDate: end,
      referenceId: params['reference-id'],
      criticalLevel,
      workspaceId: workspace.id,
    })
    const { data, total, page, limit, totalPages } = result

    return { data, total, page, limit, totalPages, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
