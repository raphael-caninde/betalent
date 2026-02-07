import { z } from 'zod'
import type { DocumentType } from '~/server/app/core/models/document-type.model'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: DocumentType }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)

  try {
    await requireAuth(event)
    const data = await services.documentType.getById(id)

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
