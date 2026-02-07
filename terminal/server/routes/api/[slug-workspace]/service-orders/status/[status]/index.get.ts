import { z } from 'zod'
import type { ServiceOrder } from '~/server/app/core/models/service-order-model'
import { handleError } from '~/server/errors/handleError'
import { serviceOrderStatusSchema } from '~/utils/schemas/service-order-status-schema'

export default defineEventHandler<Promise<{ data: ServiceOrder[] }>>(async (event) => {
  const { services } = useCoreModule()
  const params = await getValidatedRouterParams(
    event,
    z.object({ status: serviceOrderStatusSchema, 'slug-workspace': z.string() }).parse,
  )
  const status = params.status
  const slug = params['slug-workspace']
  try {
    const workspace = await services.workspace.getBySlug(slug)
    const data = await services.serviceOrder.getServiceOrders({ status, workspaceId: workspace.id })

    return { data }
  } catch (err) {
    throw handleError(err)
  }
})
