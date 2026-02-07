import { CreateResourceError, NotFoundError } from '~/server/errors'
import { getErrorMessage } from '~/server/errors/get-error-message'
import type {
  NewServiceOrderAttachment,
  ServiceOrderAttachment,
} from '../../core/models/service-order-attachment-model'
import type { ServiceOrderAttachmentRepository } from '../repository/service-order-attachment-repository'
import { SectionTypeEnum } from '~/server/types/enums/section-type.enum'
import type { ServiceOrderRepository } from '../repository/service-order-repository'
import { ServiceOrderStatusEnum } from '~/server/types/enums/service-order-status.enum'

export class ServiceOrderAttachmentService {
  constructor(
    private readonly repository: ServiceOrderAttachmentRepository,
    private readonly serviceOrderRepository: ServiceOrderRepository,
  ) {}

  async create(params: { serviceOrderAttachment: NewServiceOrderAttachment; changedByUserId: string }) {
    const { serviceOrderAttachment, changedByUserId } = params
    try {
      const attachment = await this.repository.create({ serviceOrderAttachment, changedByUserId })

      if (serviceOrderAttachment.section === SectionTypeEnum.DEVOLUCAO_DAS_FERRAMENTAS) {
        await this.serviceOrderRepository.update({
          id: attachment.serviceOrderId,
          data: { status: ServiceOrderStatusEnum.FINALIZADA },
          changedByUserId,
        })
        const { services } = useCoreModule()
        const emails = [
          'manutencao.rg@odfjellterminals.com.br',
          'seguranca.rg@odfjellterminals.com.br',
          'operacao.rg@odfjellterminals.com.br',
        ]

        const serviceOrder = await services.serviceOrder.getById(attachment.serviceOrderId)

        await services.emailService.sendEmail({
          emails,
          subject: 'Formulário de devolução de ferramentas anexado',
          customData: {
            code: serviceOrder.code,
            action: `Formulário de devolução anexado em ${new Date().toLocaleString()}`,
            anexo: attachment.url,
          serviceType: serviceOrder.serviceType,
        },
      })
    }

      return attachment
    } catch (error) {
      throw new CreateResourceError(`Falha ao criar anexo da Ordem de Serviço: ${getErrorMessage(error)}`)
    }
  }

  async delete(params: { attachment: ServiceOrderAttachment; changedByUserId: string }) {
    const { attachment, changedByUserId } = params
    try {
      await this.repository.delete({ attachmentId: attachment.id, changedByUserId })

      if (attachment.section === SectionTypeEnum.DEVOLUCAO_DAS_FERRAMENTAS) {
        await this.serviceOrderRepository.update({
          id: attachment.serviceOrderId,
          data: { status: ServiceOrderStatusEnum.AGUARDANDO_ANEXO_DEVOLUCAO },
          changedByUserId,
        })
      }
    } catch (error) {
      throw new CreateResourceError(`Falha ao deletar anexo da Ordem de Serviço: ${getErrorMessage(error)}`)
    }
  }
  async getById(id: string): Promise<ServiceOrderAttachment> {
    const attachment = await this.repository.getById(id)

    if (!attachment) {
      throw new NotFoundError('Anexo não encontrado')
    }

    return attachment
  }
}
