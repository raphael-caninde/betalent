import type { EmployeeDocumentsDTO } from '~/server/app/core/dto/employee-documents'
import type { EmployeeDocument } from '~/server/app/core/models/employee-document.model'
import { handleError } from '~/server/errors/handleError'
import { createEmployeeDocumentSchema } from '~/utils/schemas/employee-document-schema'

export default defineEventHandler<{ body: EmployeeDocumentsDTO }, Promise<{ data: EmployeeDocument }>>(
  async (event) => {
    const { services } = useCoreModule()
    const body = await readValidatedBody(event, createEmployeeDocumentSchema.parse)
    const { employeeId, documentTypeId } = body
    try {
      await requireAuth(event)

      await services.employee.getById(employeeId)
      await services.documentType.getById(documentTypeId)

      const data = await services.employeeDocument.create(body)

      return {
        data,
        statusCode: 201,
      }
    } catch (err) {
      throw handleError(err)
    }
  },
)
