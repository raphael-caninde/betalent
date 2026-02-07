import type { DocumentType } from '~/server/app/core/models/document-type.model'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: DocumentType[] }>>(async (event) => {
  const { services } = useCoreModule()

  try {
    await requireAuth(event)
    const data = await services.documentType.getAll()

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
