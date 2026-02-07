import { z } from 'zod/v4'
import { ActivityClassificationEnum } from '~/server/types/enums/activity-classification-enum'
import { AttachmentTypeEnum } from '~/server/types/enums/attachment-type.enum'
import { CriticalLevelEnum } from '~/server/types/enums/critical-level.enum'
import { SectionTypeEnum } from '~/server/types/enums/section-type.enum'
import { ServiceTypeEnum } from '~/server/types/enums/service-type-color.enum'
import { SignatureSectionEnum } from '~/server/types/enums/signature-section-enum'
import { SignatureTypeEnum } from '~/server/types/enums/signature-type-enum'

export const createServiceOrderSchema = z
  .object({
    primaryRequesterId: z.uuid({ error: 'O solicitante principal é obrigatório' }),
    secondaryRequesterId: z.uuid({ error: 'O solicitante secundário é obrigatório' }),
    areaId: z.uuid({ error: 'A área é obrigatória' }),
    description: z.string().min(1, { message: 'A descrição é obrigatória' }),
    code: z.string().optional(),
    workShift: z.string().min(1, { message: 'O turno de trabalho é obrigatório' }),
    numberOfPeople: z.coerce.number().int().min(1, { message: 'O número de pessoas deve ser pelo menos 1' }),
    companies: z
      .array(z.uuid({ error: 'A empresa é obrigatória' }))
      .min(1, { message: 'Pelo menos uma empresa deve ser informada' }),

    serviceType: z.enum(Object.values(ServiceTypeEnum) as [ServiceTypeEnum, ...ServiceTypeEnum[]], {
      message: 'Tipo de serviço inválido ou ausente',
    }),
    criticalLevel: z.enum(Object.values(CriticalLevelEnum) as [CriticalLevelEnum, ...CriticalLevelEnum[]], {
      message: 'Nível crítico inválido ou ausente',
    }),
    expectedStartDate: z.coerce.date({ message: 'A data de início é obrigatória ou está incorreta' }).optional(),
    expectedEndDate: z.coerce.date({ message: 'A data de término é obrigatória ou está incorreta' }).optional(),
    latitude: z.string({ message: 'A latitude é obrigatória' }),
    longitude: z.string({ message: 'A longitude é obrigatória' }),
    risksInvolved: z
      .array(
        z.enum(Object.values(ServiceTypeEnum) as [ServiceTypeEnum, ...ServiceTypeEnum[]], {
          message: 'Os riscos envolvidos devem ser um dos valores válidos',
        }),
      )
      .default([]),
    activityClassification: z.enum(
      Object.values(ActivityClassificationEnum) as [ActivityClassificationEnum, ...ActivityClassificationEnum[]],
      {
        message: 'A classificação da atividade é obrigatória',
      },
    ),
  })
  .refine(
    ({ expectedStartDate, expectedEndDate }) => {
      if (!expectedStartDate || !expectedEndDate) return true
      const diffMs = expectedEndDate.getTime() - expectedStartDate.getTime()
      const diffDays = diffMs / (1000 * 60 * 60 * 24)
      return diffDays <= 7
    },
    {
      message: 'A data de término prevista deve ser no máximo 7 dias após a data de início prevista',
      path: ['expectedEndDate'],
    },
  )
  .refine(
    ({ expectedStartDate, expectedEndDate, activityClassification }) => {
      if (
        activityClassification === ActivityClassificationEnum.DESATIVACAO_TEMPORARIA_SISTEMA_INCENDIO
      ) {
        return true // Não obrigatório
      }
      return !!expectedStartDate && !!expectedEndDate
    },
    {
      message: 'A data de início e término são obrigatórias',
      path: ['expectedStartDate', 'expectedEndDate'],
    },
  )

export type ServiceOrderFormSchema = z.infer<typeof createServiceOrderSchema>

export const approveServiceOrderStepSchema = z.object({
  serviceOrderId: z.uuid({ error: 'O ID da ordem de serviço é obrigatório' }),
  reason: z.string(),
})

export const updateServiceOrderSchema = createServiceOrderSchema.extend({
  id: z.uuid({ error: 'O ID deve ser um UUID válido' }),
})

export const createSignedUrlServiceOrderSchema = z.object({
  serviceOrderId: z.uuid({ message: 'O ID da ordem de serviço é obrigatório' }),
  mimetype: z.string({ message: 'O tipo MIME é obrigatório' }),
})

export const createServiceOrderAttachmentSchema = z.object({
  serviceOrderId: z.uuid({ message: 'O ID da ordem de serviço é obrigatório' }),
  url: z.string({ message: 'A URL é obrigatória' }),
  type: z.string({ message: 'O tipo é obrigatório' }),
  section: z.enum(
    [
      SectionTypeEnum.ANEXOS_DA_OPERACAO,
      SectionTypeEnum.ANEXOS_A_SEREM_UTILIZADOS,
      SectionTypeEnum.DEVOLUCAO_DAS_FERRAMENTAS,
    ] as [
      SectionTypeEnum.ANEXOS_DA_OPERACAO,
      SectionTypeEnum.ANEXOS_A_SEREM_UTILIZADOS,
      SectionTypeEnum.DEVOLUCAO_DAS_FERRAMENTAS,
    ],
    { message: 'A seção é obrigatória e deve ser um dos valores válidos' },
  ),
  expirationDate: z.coerce.date({ message: 'A data de expiração é obrigatória' }).optional(),
}).refine(
  (data) =>
    data.section !== SectionTypeEnum.DEVOLUCAO_DAS_FERRAMENTAS ||
    data.expirationDate === undefined,
  {
    message: 'expirationDate deve ser omitido para devolução das ferramentas',
    path: ['expirationDate'],
  },
).refine(
  (data) =>
    data.section === SectionTypeEnum.DEVOLUCAO_DAS_FERRAMENTAS ||
    data.expirationDate !== undefined ||
    data.type === AttachmentTypeEnum.SERVICO_EM_ESPACO_CONFINADO_ANEXO_C ||
    data.type === AttachmentTypeEnum.LISTA_DE_VERIFICACOES,
  {
    message: 'A data de expiração é obrigatória exceto para devolução das ferramentas, Anexo C ou Lista de Verificações',
    path: ['expirationDate'],
  },
).refine(
  (data) =>
    data.type !== AttachmentTypeEnum.SERVICO_EM_ESPACO_CONFINADO_ANEXO_C &&
    data.type !== AttachmentTypeEnum.LISTA_DE_VERIFICACOES ||
    data.expirationDate === undefined,
  {
    message: 'expirationDate deve ser omitido para Anexo C ou Lista de Verificações',
    path: ['expirationDate'],
  },
).refine(
  (data) => {
    if (
      data.section === SectionTypeEnum.DEVOLUCAO_DAS_FERRAMENTAS ||
      data.expirationDate === undefined ||
      data.type === AttachmentTypeEnum.SERVICO_EM_ESPACO_CONFINADO_ANEXO_C ||
      data.type === AttachmentTypeEnum.LISTA_DE_VERIFICACOES
    ) {
      return true
    }
    const now = new Date()
    const minDays = data.type === AttachmentTypeEnum.AST ? 7 : 30
    const minDate = new Date(now.getTime() + minDays * 24 * 60 * 60 * 1000)
    return data.expirationDate > minDate
  },
  {
    message: 'A data de expiração deve ser superior a 30 dias a partir de hoje, ou 7 dias para AST',
    path: ['expirationDate'],
  },
)

export const createtServiceOrderSignatureSchema = z.object({
  serviceOrderId: z.string({ message: 'O ID da ordem de serviço é obrigatório e deve ser uma string' }),
  employeeId: z.string({ message: 'O ID do funcionário é obrigatório e deve ser uma string' }),
  url: z.string({ message: 'A URL é obrigatória' }),
  type: z.enum(Object.values(SignatureTypeEnum) as [SignatureTypeEnum, ...SignatureTypeEnum[]], {
    message: 'Tipo de assinatura inválido ou ausente',
  }),
  section: z.enum(Object.values(SignatureSectionEnum) as [SignatureSectionEnum, ...SignatureSectionEnum[]], {
    message: 'Seção de assinatura inválida ou ausente',
  }),
})

export const createServiceOrderRevalidateSchema = z.object({
  serviceOrderId: z.string({ message: 'O ID da ordem de serviço é obrigatório e deve ser uma string' }),
  employeeId: z.string({ message: 'O ID do funcionário é obrigatório e deve ser uma string' }),
  signatureUrl: z.string({ message: 'A URL da assinatura é obrigatória' }),
  revalidateAt: z.coerce.date({ message: 'A data de revalidação é obrigatória' }),
  type: z.enum(
    [SignatureTypeEnum.EMITENTE, SignatureTypeEnum.REQUISITANTE] as [
      SignatureTypeEnum.EMITENTE,
      SignatureTypeEnum.REQUISITANTE
    ],
    {
      message: 'Tipo de assinatura inválido ou ausente',
    }
  ), 
  cycleIndex: z.number().int().min(1, { message: 'O índice do ciclo deve ser um inteiro positivo' }), 
})
