import { z } from 'zod'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'

export default defineEventHandler<Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)
  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    await services.confinedSpace.delete(id)

    return { message: `ConfinedSpace with ID ${id} deleted successfully`, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
