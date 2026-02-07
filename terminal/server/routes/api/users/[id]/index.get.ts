import { z } from 'zod/v4'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string() }).parse)

  try {
    await requireAuth(event)
    const data = await services.user.getById(id)

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
