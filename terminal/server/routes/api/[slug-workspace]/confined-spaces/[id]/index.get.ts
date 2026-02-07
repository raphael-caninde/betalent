import { z } from 'zod'
import type { ConfinedSpace } from '~/server/app/core/models/confined-space-model'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: ConfinedSpace }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)

  try {
    await requireAuth(event)
    const data = await services.confinedSpace.getById(id)

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
