import type { Insertable, Selectable, Updateable } from 'kysely'
import type { ServiceOrderAttachmentTable } from '~/server/database/types'
import type { SectionTypeEnum } from '~/server/types/enums/section-type.enum'

export type ServiceOrderAttachment = Selectable<ServiceOrderAttachmentTable>
export type NewServiceOrderAttachment = Omit<Insertable<ServiceOrderAttachmentTable>, 'section'> & {
  section:
    | SectionTypeEnum.ANEXOS_DA_OPERACAO
    | SectionTypeEnum.ANEXOS_A_SEREM_UTILIZADOS
    | SectionTypeEnum.DEVOLUCAO_DAS_FERRAMENTAS
}
export type ServiceOrderAttachmentUpdate = Omit<Updateable<ServiceOrderAttachmentTable>, 'section'> & {
  section?:
    | SectionTypeEnum.ANEXOS_DA_OPERACAO
    | SectionTypeEnum.ANEXOS_A_SEREM_UTILIZADOS
    | SectionTypeEnum.DEVOLUCAO_DAS_FERRAMENTAS
}
