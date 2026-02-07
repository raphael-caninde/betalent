import { z } from 'zod/v4'
import type { ConfinedSpaceDTO } from '~/server/app/core/dto/confined-space'
import type { ConfinedSpace } from '~/server/app/core/models/confined-space-model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { createConfinedSpaceSchema } from '~/utils/schemas/confined-space-chema'

export default defineEventHandler<{ body: ConfinedSpaceDTO }, Promise<{ data: ConfinedSpace }>>(async (event) => {
  const { services } = useCoreModule()
  const body = await readValidatedBody(event, createConfinedSpaceSchema.parse)
  const param = await getValidatedRouterParams(event, z.object({ 'slug-workspace': z.string() }).parse)
  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    const workspace = await services.workspace.getBySlug(param['slug-workspace'])

    const data = await services.confinedSpace.create({ ...body, workspaceId: workspace.id })

    return { data, statusCode: 201 }
  } catch (err) {
    throw handleError(err)
  }
})
