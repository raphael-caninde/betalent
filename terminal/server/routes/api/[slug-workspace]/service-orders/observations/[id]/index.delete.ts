import { z } from 'zod'
import { handleError } from '~/server/errors/handleError'
import { modifyIfCreatorAbility } from '~/server/policies/admin.ability'

export default defineEventHandler<Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)

  try {
    await requireAuth(event)
    const observation = await services.serviceOrderObservation.getById(id)

    await authorize(event, modifyIfCreatorAbility, observation.createdBy)

    await services.serviceOrderObservation.delete(id)

    return { message: 'Observation deleted successfully' }
  } catch (err) {
    throw handleError(err)
  }
})
