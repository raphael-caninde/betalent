import type { WorkspaceWithSlugDTO } from '~/server/app/core/dto/workspace'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: WorkspaceWithSlugDTO[] }>>(async (event) => {
  const { services } = useCoreModule()

  try {
    await requireAuth(event)

    const { user } = event.context.auth
    const userId = user.id
    const data = await services.user.getWorkspaceMembers({ userId })

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
