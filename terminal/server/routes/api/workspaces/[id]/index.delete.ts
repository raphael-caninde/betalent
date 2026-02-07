import { z } from 'zod'
import { DeleteResourceError } from '~/server/errors'
import { getErrorMessage } from '~/server/errors/get-error-message'
import { crudAbility } from '~/server/policies/admin.ability'

export default defineEventHandler<Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)

  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    await services.workspace.getById(id)

    await services.workspace.delete(id)

    return { message: `Workspace with ID ${id} deleted successfully`, statusCode: 200 }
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
