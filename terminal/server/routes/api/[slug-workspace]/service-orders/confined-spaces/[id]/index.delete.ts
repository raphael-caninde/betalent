import { z } from 'zod'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)

  try {
    await requireAuth(event)
    await services.serviceOrderConfinedSpace.getConfinedSpace({ id })

    await services.serviceOrderConfinedSpace.delete({ id, changedByUserId: event.context.auth.user.employeeId })

    return { message: 'Confined space deleted successfully' }
  } catch (err) {
    throw handleError(err)
  }
})
