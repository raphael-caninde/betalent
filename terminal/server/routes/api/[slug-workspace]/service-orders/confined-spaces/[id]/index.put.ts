import { z } from 'zod'
import type { UpdateServiceOrderDTO } from '~/server/app/core/dto/service-order'
import type { ServiceOrderConfinedSpace } from '~/server/app/core/models/service-order-confined-space'
import { handleError } from '~/server/errors/handleError'
import { updateServiceOrderConfinedSpaceSchema } from '~/utils/schemas/service-order-confined-space-chema'

export default defineEventHandler<{ body: UpdateServiceOrderDTO }, Promise<{ data: ServiceOrderConfinedSpace }>>(
  async (event) => {
    const { services } = useCoreModule()
    const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)
    const body = await readValidatedBody(event, updateServiceOrderConfinedSpaceSchema.parse)
    try {
      await requireAuth(event)

      await services.serviceOrderConfinedSpace.getConfinedSpace({ id })
      
      if (body.entrySupervisorId) {
        await services.employee.getById(body.entrySupervisorId)
      }
      if (body.safetyObserverId) {
        await services.employee.getById(body.safetyObserverId)
      }
      const changedByUserId = event.context.auth.user.employeeId

      const data = await services.serviceOrderConfinedSpace.update({ id, updateconfinedSpace: body, changedByUserId })

      return { data, statusCode: 200 }
    } catch (err) {
      throw handleError(err)
    }
  },
)
