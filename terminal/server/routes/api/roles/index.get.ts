import type { Role } from '~/server/app/core/models/role-model'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: Role[] }>>(async (event) => {
  const { services } = useCoreModule()

  try {
    await requireAuth(event)
    const data = await services.role.getAll()

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
