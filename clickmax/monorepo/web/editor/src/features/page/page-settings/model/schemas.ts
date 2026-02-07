import { z } from 'zod'
import { isPhoneValid } from '@/shared/lib/validators'

export const seoSchema = z.object({
  seoName: z.string().min(1, 'O título é obrigatório'),
  seoDescription: z.string().optional(),
  seoKeyWords: z.string().optional(),
  isSearchEnginesEnabled: z.boolean().optional(),
})

export const socialMediaSchema = z.object({
  socialMediaShareCompanyName: z
    .string()
    .min(1, 'Campo obrigatório. Por favor, forneça o nome da sua empresa para continuar.'),
  socialMediaShareTitle: z
    .string()
    .min(1, 'Campo obrigatório. Por favor, forneça o título de compartilhamento para continuar.'),
  socialMediaShareDescription: z
    .string()
    .min(
      1,
      'Campo obrigatório. Por favor, forneça a descrição de compartilhamento para continuar.',
    ),
})

export const whatsappSchema = z.object({
  number: z
    .string()
    .min(1, 'O número é obrigatório')
    .refine((value) => isPhoneValid(value), {
      message: 'Insira um número válido',
    }),
  message: z.string(),
  icon: z.string(),
  position: z.string(),
})

export const metaSchema = z.object({
  trackingId: z
    .string()
    .min(1, 'Campo obrigatório. Por favor, forneça a ID de rastreamento para continuar.'),
  token: z.string().optional(),
  accessEvent: z.string().min(1, 'Campo obrigatório. Por favor, Selecione um Evento de Acesso.'),
  testEventCode: z.string().optional(),
  formConversionEvent: z.string().optional(),
})

export const googleAnalyticsSchema = z.object({
  trackingId: z
    .string()
    .min(1, 'Campo obrigatório. Por favor, forneça a ID de rastreamento para continuar.'),
})

export const googleTagManagerSchema = z.object({
  trackingId: z
    .string()
    .min(1, 'Campo obrigatório. Por favor, forneça a ID de rastreamento para continuar.'),
})

export const pageCodeSchema = z.object({
  codeName: z.string().optional(),
  code: z.string().optional(),
})

export const safetySchema = z.object({
  isFormDataEncryptionEnabled: z.boolean().optional(),
  isSSLEnabled: z.boolean().optional(),
})

export const speedSchema = z.object({
  isImageOptimizationEnabled: z.boolean().optional(),
  isJSOptimizationEnabled: z.boolean().optional(),
  isCSSOptimizationEnabled: z.boolean().optional(),
  isHTMLOptimizationEnabled: z.boolean().optional(),
  isShimmerEffectEnabled: z.boolean().optional(),
  isLazyLoadingEnabled: z.boolean().optional(),
})
