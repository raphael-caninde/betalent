import { z } from 'zod'

const IntegrationSchema = {
  createInput: z.object({
    name: z.string().min('1', 'name'),
    active: z.boolean().default(false),
    platform: z.string({
      required_error: 'platform'
    }).min('1'),
    token: z.string().min('1', 'token'),
    apiTokens: z.string().optional(),
    clientId: z.string().optional(),
    clientSecret: z.string().optional(),
    affiliateCode: z.string().optional(),
    alias: z.string().optional(),
    receiveLeads: z.boolean().optional(),
  }).superRefine((val, ctx) => {
    if (val.platform === 'yampi' && (val.apiTokens || '').trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.too_small,
        path: ['apiTokens'],
        message: 'apiTokens',
      })
    }
    if (val.platform === 'yampi' && (val.clientSecret || '').trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.too_small,
        path: ['clientSecret'],
        message: 'clientSecret',
      })
    }
    if (val.platform === 'startbet' && (val.affiliateCode || '').trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.too_small,
        path: ['affiliateCode'],
        message: 'affiliateCode',
      })
    }
    if (val.platform === 'yampi' && (val.alias || '').trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.too_small,
        path: ['alias'],
        message: 'alias',
      })
    }
  }),
  createOutput: z.object({
    name: z.string().min('1', 'name'),
    active: z.boolean().default(false),
    url: z
      .string({ required_error: 'URL é obrigatória' })
      .min(1, 'A URL não pode estar vazia')
      .url('URL inválida'),
    platform: z.string({
      required_error: 'platform'
    }).min('1'),
    trigger: z.string({
      required_error: 'event'
    }).min('1'),
    bearerToken: z.string().optional(),
    empresaUuid: z.string().optional(),
    apiKey: z.string().optional(),
    apiUrl: z.string().optional(),
    listId: z.string().optional(),
    funnelId: z.string().optional(),
  }).superRefine((val, ctx) => {
    if (val.platform === 'notadoinfoprodutor') {
      if ((val.bearerToken || '').trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.too_small,
          path: ['bearerToken'],
          message: 'bearerToken',
        })
      }
      if ((val.empresaUuid || '').trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.too_small,
          path: ['empresaUuid'],
          message: 'empresaUuid',
        })
      }
    }

    if (val.platform === 'activecampaignout') {
      if ((val.apiKey || '').trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.too_small,
          path: ['apiKey'],
          message: 'apiKey',
        })
      }
      if ((val.apiUrl || '').trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.too_small,
          path: ['apiUrl'],
          message: 'apiUrl',
        })
      }
      if (val.trigger === 'LEAD_CREATED' && (val.listId || '').trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.too_small,
          path: ['listId'],
          message: 'listId',
        })
      }
      if (val.trigger === 'LEAD_CREATED' && (val.funnelId || '').trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.too_small,
          path: ['funnelId'],
          message: 'funnelId',
        })
      }
    }
  }),
  testOutput: z.object({
    url: z
      .string({ required_error: 'url' })
      .min('1', 'url'),
    trigger: z.string({
      required_error: 'event'
    }).min('1'),
  }),
}

export default IntegrationSchema
