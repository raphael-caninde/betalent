import { z } from 'zod/v4'
import type { UpdateAreaDTO } from '~/server/app/core/dto/area'
import type { Area } from '~/server/app/core/models/area-model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { updateAreaSchema } from '~/utils/schemas/area-schema'

export default defineEventHandler<{ body: UpdateAreaDTO }, Promise<{ data: Area }>>(async (event) => {
  const { services } = useCoreModule()

  const { id } = await getValidatedRouterParams(event, z.object({ id: z.uuid() }).parse)

  const body = await readValidatedBody(event, updateAreaSchema.parse)
  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    const data = await services.area.update({ id, updateArea: body })

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
