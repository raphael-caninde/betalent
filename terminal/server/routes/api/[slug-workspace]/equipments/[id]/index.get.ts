import { z } from 'zod/v4'
import type { Equipment } from '~/server/app/core/models/equipment-model'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: Equipment }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.uuid() }).parse)

  try {
    await requireAuth(event)
    const data = await services.equipament.getById(id)

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
