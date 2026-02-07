import { CreateResourceError, NotFoundError, UpdateResourceError } from '~/server/errors'
import type { NewServiceOrder, ServiceOrder, UpdateServiceOrder } from '../../core/models/service-order-model'
import type { ServiceOrderRepository } from '../repository/service-order-repository'
import { getErrorMessage } from '~/server/errors/get-error-message'
import type { ApprovedServiceOrderStepDTO, RejectServiceOrderStepDTO } from '../../core/dto/service-order'
import { ServiceOrderStatusEnum } from '~/server/types/enums/service-order-status.enum'
import type { ServiceOrderObservation } from '../../core/models/service-order-observation-model'
import { buildColors } from '~/server/utils/colors'
import type { ReportDTO } from '../../core/dto/report'
import { ReportEnum } from '~/server/types/enums/report-enum'
import { ServiceTypeEnum } from '~/server/types/enums/service-type-color.enum'
import { CriticalLevelEnum } from '~/server/types/enums/critical-level.enum'
import { AttachmentTypeEnum } from '~/server/types/enums/attachment-type.enum'
import type { ServiceOrderConfinedSpaceRepository } from '../repository/service-order-confined-space-repository'
import { ActivityClassificationEnum } from '~/server/types/enums/activity-classification-enum'

export class ServiceOrderService {
  constructor(
    private readonly repository: ServiceOrderRepository,
    private readonly confinedSpaceRepository: ServiceOrderConfinedSpaceRepository,
  ) {}

  async create(params: { serviceOrders: NewServiceOrder; companies: string[] }) {
    const { serviceOrders, companies } = params
    const colors = serviceOrders.risksInvolved ? [...serviceOrders.risksInvolved] : []

    // setar as cores
    colors.push(serviceOrders.serviceType)
    serviceOrders.colors = buildColors(colors as ServiceTypeEnum[])

    // definir os anexo obrigatorios
    const requiredQuestionsByLevel: Record<CriticalLevelEnum, string[]> = {
      [CriticalLevelEnum.NIVEL_3_EMITIR_PT_LISTA_DE_VERIFICACOES_E_AST_E_APR]: [
        AttachmentTypeEnum.APR,
        AttachmentTypeEnum.LISTA_DE_VERIFICACOES,
        AttachmentTypeEnum.AST,
      ],
      [CriticalLevelEnum.NIVEL_2_EMITIR_PT_LISTA_DE_VERIFICACOES_E_AST]: [
        AttachmentTypeEnum.LISTA_DE_VERIFICACOES,
        AttachmentTypeEnum.AST,
      ],
      [CriticalLevelEnum.NIVEL_1_EMITIR_PT_E_AST]: [AttachmentTypeEnum.AST],
    }

    const requiredQuestions: string[] = requiredQuestionsByLevel[serviceOrders.criticalLevel] ?? []

    try {
      // Se houver algum risco envolvido, atualiza o nível crítico para NÍVEL 2
      if ((serviceOrders.risksInvolved?.length ?? 0) > 0) {
        serviceOrders.criticalLevel = CriticalLevelEnum.NIVEL_2_EMITIR_PT_LISTA_DE_VERIFICACOES_E_AST
        requiredQuestions.push(
          ...requiredQuestionsByLevel[CriticalLevelEnum.NIVEL_2_EMITIR_PT_LISTA_DE_VERIFICACOES_E_AST],
        )
        if (serviceOrders.risksInvolved?.includes(ServiceTypeEnum.ESPACO_CONFINADO)) {
          requiredQuestions.push(AttachmentTypeEnum.SERVICO_EM_ESPACO_CONFINADO_ANEXO_C)
        }
      }

      const newServiceOrder = await this.repository.create(serviceOrders, companies, requiredQuestions)

      if (newServiceOrder.risksInvolved.includes(ServiceTypeEnum.ESPACO_CONFINADO)) {
        // criar espaço confinado
        await this.confinedSpaceRepository.create({
          serviceOrderId: newServiceOrder.id,
          createdBy: newServiceOrder.createdBy,
        })
      }

      return newServiceOrder
    } catch (error) {
      throw new CreateResourceError(`Falha ao criar Ordem de Serviço: ${getErrorMessage(error)}`)
    }
  }

  async update(params: {
    changedByUserId: string
    serviceOrder: UpdateServiceOrder
    serviceOrderId: string
    companies: string[]
  }) {
    const { changedByUserId, serviceOrder, serviceOrderId, companies } = params

    try {
      const oldValue = await this.repository.getById(serviceOrderId)

      if (oldValue?.status === ServiceOrderStatusEnum.FINALIZADA) {
        throw new UpdateResourceError('Não é possível atualizar uma ordem de serviço com status FINALIZADA')
      }

      if (
        this.isDowngradeCriticalLevel(
          oldValue?.criticalLevel as CriticalLevelEnum | undefined,
          serviceOrder.criticalLevel as CriticalLevelEnum | undefined,
        )
      ) {
        throw new UpdateResourceError('Não é permitido atualizar o nível da PT para um nível inferior.')
      }

      if ((serviceOrder.risksInvolved?.length ?? 0) > 0) {
        serviceOrder.criticalLevel = CriticalLevelEnum.NIVEL_2_EMITIR_PT_LISTA_DE_VERIFICACOES_E_AST
      }

      return await this.repository.update({ id: serviceOrderId, data: serviceOrder, changedByUserId, companies })
    } catch (error) {
      throw new UpdateResourceError(`Falha ao atualizar Ordem de Serviço: ${getErrorMessage(error)}`)
    }
  }

  async getServiceOrders(params: {
    status?: string
    serviceOrderId?: string
    workspaceId: string
    criticalLevel?: string
    serviceType?: string
    activityClassification?: string
    areaId?: string
    companyIds?: string[]
    stepId?: string,  
    createdBy?: string,
    primaryRequesterId?: string,
    secondaryRequesterId?: string,
    startDate?: Date
    endDate?: Date
    page?: number
    limit?: number
    code?: string
    number?: number
    risksInvolved?: string[]
    os?: string
  }) {
    const {
      status,
      serviceOrderId,
      workspaceId,
      criticalLevel,
      serviceType,
      activityClassification,
      areaId,
      createdBy,
      stepId,
      companyIds,
      primaryRequesterId,
      secondaryRequesterId,
      startDate,
      endDate,
      page,
      limit,
      code,
      number,
      risksInvolved,
      os
    } = params

    return await this.repository.getServiceOrders({
      status,
      id: serviceOrderId,
      workspaceId,
      criticalLevel,
      serviceType,
      activityClassification,
      areaId,
      stepId,
      createdBy,
      companyIds,
      primaryRequesterId,
      secondaryRequesterId,
      startDate,
      endDate,
      page,
      limit,
      code,
      number,
      os,
      risksInvolved
    })
  }

  async getServiceOrdersQuestionAnswers(serviceOrderId: string) {
    try {
      return await this.repository.getServiceOrdersQuestionAnswers(serviceOrderId)
    } catch (error) {
      throw new NotFoundError(`Falha ao obter respostas das perguntas da Ordem de Serviço: ${getErrorMessage(error)}`)
    }
  }

  async getById(id: string): Promise<ServiceOrder> {
    const serviceOrder = await this.repository.getById(id)

    if (!serviceOrder) {
      throw new NotFoundError(`Ordem de Serviço não encontrada: ${id}`)
    }
    return serviceOrder
  }

  async approveStep(data: ApprovedServiceOrderStepDTO): Promise<void> {
    const { serviceOrderId } = data

    const serviceOrder = await this.repository.getById(serviceOrderId)

    if (serviceOrder?.status === ServiceOrderStatusEnum.EM_ANDAMENTO) {
      throw new CreateResourceError('Ordem de Serviço já está em andamento')
    }

    const isFireSystemDisabled = serviceOrder?.activityClassification === ActivityClassificationEnum.DESATIVACAO_TEMPORARIA_SISTEMA_INCENDIO

    try {
      await this.repository.approveStep(data, isFireSystemDisabled)
    } catch (error) {
      throw new CreateResourceError(`Falha ao aprovar etapa: ${getErrorMessage(error)}`)
    }
  }

  async rejectStep(data: RejectServiceOrderStepDTO): Promise<void> {
    const { serviceOrderId } = data

    const serviceOrder = await this.repository.getById(serviceOrderId)

    if (
      serviceOrder?.status === ServiceOrderStatusEnum.EM_ANDAMENTO ||
      serviceOrder?.status === ServiceOrderStatusEnum.PRECISA_DE_REVALIDACAO
    ) {
      throw new CreateResourceError('Ordem de Serviço já está disponível')
    }

    if (serviceOrder?.status === ServiceOrderStatusEnum.SUSPENSA) {
      throw new CreateResourceError('Ordem de Serviço está suspensa')
    }

    try {
      await this.repository.rejectStep(data)
    } catch (error) {
      throw new CreateResourceError(`Falha ao rejeitar etapa: ${getErrorMessage(error)}`)
    }
  }

  async getCurrentStep(serviceOrderId: string): Promise<number | null> {
    try {
      const { currentStep } = await this.repository.getCurrentStep(serviceOrderId)
      return currentStep.stepOrder
    } catch {
      return null
    }
  }

  async addObservation(params: {
    serviceOrderId: string
    description: string
    createdBy: string
  }): Promise<ServiceOrderObservation> {
    const { serviceOrderId, description, createdBy } = params

    const { currentStep } = await this.repository.getCurrentStep(serviceOrderId)

    try {
      return await this.repository.addObservation({ serviceOrderStepId: currentStep.id, description, createdBy })
    } catch (error) {
      throw new CreateResourceError(`Falha ao adicionar observação: ${getErrorMessage(error)}`)
    }
  }

  async getInvolvedEmails(serviceOrderId: string): Promise<string[]> {
    try {
      return await this.repository.getInvolvedEmails(serviceOrderId)
    } catch (error) {
      console.error(`Falha ao obter emails envolvidos da Ordem de Serviço ${serviceOrderId}:`, getErrorMessage(error))
      return []
    }
  }

  async getReports(data: ReportDTO) {
    const { types, status, startDate, endDate, limit, page, referenceId, criticalLevel, workspaceId } = data

    try {
      switch (types) {
        case ReportEnum.BY_COLD:
          return await this.repository.getServiceTypeReports({
            serviceType: ServiceTypeEnum.A_FRIO,
            startDate,
            endDate,
            status,
            page,
            limit,
            criticalLevel,
            workspaceId,
          })
        case ReportEnum.BY_HOT:
          return await this.repository.getServiceTypeReports({
            serviceType: ServiceTypeEnum.A_QUENTE,
            startDate,
            endDate,
            status,
            page,
            limit,
            criticalLevel,
            workspaceId,
          })

        case ReportEnum.BY_COMPANY:
          return await this.repository.getByCompanyReports({
            companyId: referenceId!,
            startDate,
            endDate,
            status,
            page,
            limit,
            criticalLevel,
            workspaceId,
          })
        case ReportEnum.BY_AREA:
          return await this.repository.getByAreaReports({
            areaId: referenceId!,
            startDate,
            endDate,
            status,
            page,
            limit,
            criticalLevel,
            workspaceId,
          })
        case ReportEnum.BY_REQUESTER:
          return await this.repository.getByRequesterReports({
            requesterId: referenceId!,
            startDate,
            endDate,
            status,
            page,
            limit,
            criticalLevel,
            workspaceId,
          })

        default:
          throw new NotFoundError(`Tipo de relatório desconhecido: ${types}`)
      }
    } catch (error) {
      throw new NotFoundError(`Falha ao obter relatórios: ${getErrorMessage(error)}`)
    }
  }

  private isDowngradeCriticalLevel(oldLevel?: CriticalLevelEnum, newLevel?: CriticalLevelEnum): boolean {
    if (!oldLevel || !newLevel) return false

    const levels = [
      CriticalLevelEnum.NIVEL_1_EMITIR_PT_E_AST,
      CriticalLevelEnum.NIVEL_2_EMITIR_PT_LISTA_DE_VERIFICACOES_E_AST,
      CriticalLevelEnum.NIVEL_3_EMITIR_PT_LISTA_DE_VERIFICACOES_E_AST_E_APR,
    ]

    const oldIndex = levels.indexOf(oldLevel)
    const newIndex = levels.indexOf(newLevel)

    if (oldIndex === -1 || newIndex === -1) return false

    return newIndex < oldIndex
  }

  async getMetrics(params: { workspaceId: string; startDate?: Date; endDate?: Date }) {
    let startDate: Date | undefined
    let endDate: Date | undefined
    try {
      // faixa de data padrão  é o ano atual
      if (params.startDate && params.endDate) {
        startDate = new Date(params.startDate)
        endDate = new Date(params.endDate)
      } else {
        const now = new Date()
        startDate = new Date(now.getFullYear(), 0, 1)
        endDate = new Date(now.getFullYear(), 11, 30, 23, 59, 59, 999)
      }
      return await this.repository.getMetrics({ workspaceId: params.workspaceId, startDate, endDate })
    } catch (error) {
      throw new NotFoundError(`Falha ao obter métricas: ${getErrorMessage(error)}`)
    }
  }

  async copyOrder(params: { serviceOrderId: string; createdBy: string }) {
    const { serviceOrderId, createdBy } = params
    try {
      return await this.repository.copyOrder({ serviceOrderId, createdBy })
    } catch (error) {
      throw new NotFoundError(`Falha ao copiar ordem de serviço: ${getErrorMessage(error)}`)
    }
  }
}
