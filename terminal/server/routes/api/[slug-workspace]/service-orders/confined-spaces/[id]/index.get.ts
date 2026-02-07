import { z } from 'zod'
import type { ServiceOrderConfinedSpace } from '~/server/app/core/models/service-order-confined-space'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: ServiceOrderConfinedSpace }>>(async (event) => {
  await requireAuth(event)
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)

  try {
    await services.serviceOrder.getById(id)
    const confinedSpace = await services.serviceOrderConfinedSpace.getConfinedSpace({
      serviceOrderId: id,
    })

    return { data: confinedSpace, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
