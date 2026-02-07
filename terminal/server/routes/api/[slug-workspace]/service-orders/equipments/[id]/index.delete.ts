import { z } from 'zod/v4'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'

export default defineEventHandler<Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.uuid() }).parse)
  try {
    await requireAuth(event)
    await services.serviceOrderEquipment.deleteById(id)

    return { message: 'Equipamento removido com sucesso', statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
