import { z } from 'zod'
import type { UpdateDocumentTypeDTO } from '~/server/app/core/dto/document-type'
import type { DocumentType } from '~/server/app/core/models/document-type.model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { updateDocumentTypeSchema } from '~/utils/schemas/document-type-schema'

export default defineEventHandler<{ body: UpdateDocumentTypeDTO }, Promise<{ data: DocumentType }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)

  const body = await readValidatedBody(event, updateDocumentTypeSchema.parse)
  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    const data = await services.documentType.update({ id, updateDocumentType: body })

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
