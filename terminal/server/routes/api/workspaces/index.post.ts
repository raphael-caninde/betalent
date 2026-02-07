import type { WorkspaceDTO } from '~/server/app/core/dto/workspace'
import type { Workspace } from '~/server/app/core/models/workspace-model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { createWorkspaceSchema } from '~/utils/schemas/workspace-schema'

export default defineEventHandler<{ body: WorkspaceDTO }, Promise<{ data: Workspace }>>(async (event) => {
  const { services } = useCoreModule()
  const body = await readValidatedBody(event, createWorkspaceSchema.parse)
  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    const data = await services.workspace.create(body)

    return { data, statusCode: 201 }
  } catch (err) {
    throw handleError(err)
  }
})
