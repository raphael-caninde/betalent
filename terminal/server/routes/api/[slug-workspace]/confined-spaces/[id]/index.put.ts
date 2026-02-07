import { z } from 'zod'
import type { UpdateConfinedSpaceDTO } from '~/server/app/core/dto/confined-space'
import type { ConfinedSpace } from '~/server/app/core/models/confined-space-model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { updateConfinedSpaceSchema } from '~/utils/schemas/confined-space-chema'

export default defineEventHandler<{ body: UpdateConfinedSpaceDTO }, Promise<{ data: ConfinedSpace }>>(async (event) => {
  const { services } = useCoreModule()

  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)

  const body = await readValidatedBody(event, updateConfinedSpaceSchema.parse)
  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    await services.confinedSpace.getById(id)

    const data = await services.confinedSpace.update({ id, confinedSpace: body })

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
