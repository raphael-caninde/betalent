import { z } from 'zod/v4'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'

export default defineEventHandler<Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string() }).parse)

  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    await services.user.getById(id)
    await services.user.delete(id)

    return { message: `User with ID ${id} deleted successfully`, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
