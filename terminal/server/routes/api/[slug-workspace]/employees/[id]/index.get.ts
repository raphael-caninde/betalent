import { z } from 'zod'
import type { Employee } from '~/server/app/core/models/employee-model'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: Employee }>>(async (event) => {
  await requireAuth(event)
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)

  try {
    await requireAuth(event)
    const data = await services.employee.getById(id)

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
