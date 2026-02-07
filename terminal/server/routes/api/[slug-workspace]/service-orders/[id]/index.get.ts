import { z } from 'zod'
import type { ServiceOrder } from '~/server/app/core/models/service-order-model'
import { NotFoundError } from '~/server/errors'
import { handleError } from '~/server/errors/handleError'
import { ServiceOrderStatusEnum } from '~/server/types/enums/service-order-status.enum'

export default defineEventHandler<Promise<{ data: ServiceOrder }>>(async (event) => {
  //await requireAuth(event)
  const { services } = useCoreModule()
  const params = await getValidatedRouterParams(
    event,
    z.object({ id: z.string().uuid(), 'slug-workspace': z.string() }).parse,
  )

  const id = params.id
  const slug = params['slug-workspace']
  const query = getQuery(event)
  const status = query.status as ServiceOrderStatusEnum | undefined

  if (status && !Object.values(ServiceOrderStatusEnum).includes(status as ServiceOrderStatusEnum)) {
    throw handleError(
      new Error(`Invalid status value. Accepted values are: ${Object.values(ServiceOrderStatusEnum).join(', ')}`),
    )
  }

  try {
    const workspace = await services.workspace.getBySlug(slug)
    await services.serviceOrder.getById(id)
    const { data: serviceOrder } = await services.serviceOrder.getServiceOrders({
      serviceOrderId: id,
      workspaceId: workspace.id,
      status,
    })
    if (serviceOrder.length === 0) {
      throw new NotFoundError('Service order not found in workspace')
    }
    return { data: serviceOrder[0], statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
