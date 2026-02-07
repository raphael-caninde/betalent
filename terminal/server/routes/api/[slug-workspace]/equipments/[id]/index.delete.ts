import { z } from 'zod/v4'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'

export default defineEventHandler<Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.uuid() }).parse)
  try {
    await requireAuth(event)
    const { role } = event.context.auth
    await authorize(event, crudAbility, role)

    await services.equipament.delete(id)

    return { message: `Equipment with ID ${id} deleted successfully`, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
