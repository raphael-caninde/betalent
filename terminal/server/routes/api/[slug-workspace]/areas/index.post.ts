import { z } from 'zod/v4'
import type { AreaDTO } from '~/server/app/core/dto/area'
import type { Area } from '~/server/app/core/models/area-model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { createAreaSchema } from '~/utils/schemas/area-schema'

export default defineEventHandler<{ body: AreaDTO }, Promise<{ data: Area }>>(async (event) => {
  const { services } = useCoreModule()
  const body = await readValidatedBody(event, createAreaSchema.parse)
  const param = await getValidatedRouterParams(event, z.object({ 'slug-workspace': z.string() }).parse)

  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    const workspace = await services.workspace.getBySlug(param['slug-workspace'])

    const data = await services.area.create({ ...body, workspaceId: workspace.id })

    return { data, statusCode: 201 }
  } catch (err) {
    throw handleError(err)
  }
})
