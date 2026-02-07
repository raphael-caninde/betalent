import { z } from 'zod/v4'
import type { Area } from '~/server/app/core/models/area-model'
import { getErrorMessage } from '~/server/errors/get-error-message'

export default defineEventHandler<Promise<{ data: Area }>>(async (event) => {
  await requireAuth(event)
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.uuid() }).parse)

  try {
    const data = await services.area.getById(id)

    return { data, statusCode: 200 }
  } catch (err) {
    throw createError({
      statusCode: 500,
      message: getErrorMessage(err),
    })
  }
})
