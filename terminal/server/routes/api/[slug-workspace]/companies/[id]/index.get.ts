import { z } from 'zod'
import type { Company } from '~/server/app/core/models/company-model'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: Company }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)

  try {
    await requireAuth(event)
    const data = await services.company.getById(id)

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
