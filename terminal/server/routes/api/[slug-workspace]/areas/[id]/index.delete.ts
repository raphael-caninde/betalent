import { z } from 'zod/v4'
import { DeleteResourceError } from '~/server/errors'
import { getErrorMessage } from '~/server/errors/get-error-message'
import { crudAbility } from '~/server/policies/admin.ability'

export default defineEventHandler<Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.uuid() }).parse)

  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    await services.area.getById(id)
    await services.area.delete(id)

    return { message: `Area with ID ${id} deleted successfully`, statusCode: 200 }
  } catch (err) {
    if (err instanceof DeleteResourceError) {
      throw createError({ statusCode: 409, statusMessage: err.message })
    }
    throw createError({
      statusCode: 500,
      message: getErrorMessage(err),
    })
  }
})
