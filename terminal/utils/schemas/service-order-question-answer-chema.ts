import { z } from 'zod/v4'

const ServiceOrderQuestionAnswerSchema = z.object({
  id: z.uuid({
    message: 'O ID deve ser um UUID válido',
  }),
  answer: z.string().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  signatureId: z.string().nullable().default(null),
  isAdd: z
    .boolean({
      message: 'isAdd deve ser um booleano',
    })
    .default(false),
})

export const ServiceOrderQuestionAnswerBatchSchema = z.object({
  serviceOrderId: z.uuid({
    message: 'O ID da ordem de serviços deve ser um UUID válido',
  }),
  questionAnswers: z.array(ServiceOrderQuestionAnswerSchema).min(0),
  isConfinedSpace: z.boolean().optional().default(false),
})


export const updateServiceOrderQuestionAnswerSchema = z.object({
  id: z.uuid({
    message: 'O ID deve ser um UUID válido',
  }),
  answer: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  signatureId: z.string().nullable().default(null),
})

