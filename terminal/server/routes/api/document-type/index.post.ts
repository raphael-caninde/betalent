import type { DocumentTypeDTO } from '~/server/app/core/dto/document-type'
import type { DocumentType } from '~/server/app/core/models/document-type.model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { createDocumentTypeSchema } from '~/utils/schemas/document-type-schema'

export default defineEventHandler<{ body: DocumentTypeDTO }, Promise<{ data: DocumentType }>>(async (event) => {
  const { services } = useCoreModule()
  const body = await readValidatedBody(event, createDocumentTypeSchema.parse)

  try {
    await requireAuth(event)
    const { role } = event.context.auth
    await authorize(event, crudAbility, role)

    const data = await services.documentType.create(body)

    return { data, statusCode: 201 }
  } catch (err) {
    throw handleError(err)
  }
})
