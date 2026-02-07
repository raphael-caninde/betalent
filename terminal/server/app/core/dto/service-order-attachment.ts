import type { SectionTypeEnum } from '~/server/types/enums/section-type.enum'

export interface ServiceOrderAttachmentDTO {
  serviceOrderId: string
  url: string
  expirationDate: Date
  type: string
  section: SectionTypeEnum.ANEXOS_DA_OPERACAO | SectionTypeEnum.ANEXOS_A_SEREM_UTILIZADOS
}
