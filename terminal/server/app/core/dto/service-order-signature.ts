import type { SignatureSectionEnum } from '~/server/types/enums/signature-section-enum'
import type { SignatureTypeEnum } from '~/server/types/enums/signature-type-enum'

export interface ServiceOrderSignatureDTO {
  serviceOrderId: string
  employeeId: string
  url: string
  type: SignatureTypeEnum
  section: SignatureSectionEnum
}
