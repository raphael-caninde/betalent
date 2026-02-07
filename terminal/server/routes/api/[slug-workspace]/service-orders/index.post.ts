import { z } from 'zod'
import type { ServiceOrderDTO } from '~/server/app/core/dto/service-order'
import type { ServiceOrder } from '~/server/app/core/models/service-order-model'
import { handleError } from '~/server/errors/handleError'
import { createServiceOrderAbility } from '~/server/policies/service-order.ability'
import { createServiceOrderSchema } from '~/utils/schemas/service-order-schema'

export default defineEventHandler<{ body: ServiceOrderDTO }, Promise<{ data: ServiceOrder }>>(async (event) => {
  const { services } = useCoreModule()
  const body = await readValidatedBody(event, createServiceOrderSchema.parse)
  const param = await getValidatedRouterParams(event, z.object({ 'slug-workspace': z.string() }).parse)

  try {
    await requireAuth(event)
    const { user, role } = event.context.auth
    const createdBy = user.employeeId
    await authorize(event, createServiceOrderAbility, role)

    const workspace = await services.workspace.getBySlug(param['slug-workspace'])
    await services.area.getById(body.areaId)
    await Promise.all(body.companies.map((companyId) => services.company.getById(companyId)))
    await services.employee.getById(body.primaryRequesterId)
    await services.employee.getById(body.secondaryRequesterId)

    const { companies, ...bodyWithoutCompanies } = body

    const data = await services.serviceOrder.create({
      serviceOrders: {
        createdBy,
        ...bodyWithoutCompanies,
        workspaceId: workspace.id,
      },
      companies: body.companies,
    })

    // Send email notification after creating the service order
    const emails = await services.serviceOrder.getInvolvedEmails(data.id)

    await services.emailService.sendEmail({
      emails,
      subject: 'Nova Ordem de Serviço Criada',
      customData: {
        code: data.code,
        action: `Criada uma nova ordem de serviço as ${new Date().toLocaleString()}`,
        serviceType: data.serviceType,
      },
    })

    return { data, statusCode: 201 }
  } catch (err) {
    throw handleError(err)
  }
})
