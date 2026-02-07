import type { Workspace } from '~/server/app/core/models/workspace-model'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: Workspace[] }>>(async (event) => {
  const { services } = useCoreModule()

  try {
    const data = await services.workspace.getAll()

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
