import { z } from 'zod'

const IntegrationSchema = {
  createInput: z
    .object({
      name: z.string().min(1, 'name'),
      active: z.boolean().default(false),
      platform: z
        .string({
          required_error: 'platform',
        })
        .min(1),
      token: z.string().min(1, 'token'),
      apiTokens: z.string().optional(),
      clientId: z.string().optional(),
      clientSecret: z.string().optional(),
      affiliateCode: z.string().optional(),
      alias: z.string().optional(),
      receiveLeads: z.boolean().optional(),
      headerKey: z.string().optional(),
      headerValue: z.string().optional(),
    })
    .superRefine((val, ctx) => {
      if (val.platform === 'yampi' && (val.apiTokens || '').trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.too_small,
          path: ['apiTokens'],
          message: 'apiTokens',
          inclusive: true,
          minimum: 1,
          type: 'string',
        })
      }
      if (val.platform === 'yampi' && (val.clientSecret || '').trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.too_small,
          path: ['clientSecret'],
          message: 'clientSecret',
          inclusive: true,
          minimum: 1,
          type: 'string',
        })
      }
      if (val.platform === 'startbet' && (val.affiliateCode || '').trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.too_small,
          path: ['affiliateCode'],
          message: 'affiliateCode',
          inclusive: true,
          minimum: 1,
          type: 'string',
        })
      }
      if (val.platform === 'yampi' && (val.alias || '').trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.too_small,
          path: ['alias'],
          message: 'alias',
          inclusive: true,
          minimum: 1,
          type: 'string',
        })
      }
      if (val.platform === 'tmb' && (val.headerKey || '').trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.too_small,
          path: ['headerKey'],
          message: 'headerKey',
          inclusive: true,
          minimum: 1,
          type: 'string',
        })
      }
      if (val.platform === 'tmb' && (val.headerValue || '').trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.too_small,
          path: ['headerValue'],
          message: 'headerValue',
          inclusive: true,
          minimum: 1,
          type: 'string',
        })
      }
    }),
  createOutput: z
    .object({
      name: z.string().min(1, 'name'),
      active: z.boolean().default(false),
      url: z
        .string({ required_error: 'URL é obrigatória' })
        .min(1, 'A URL não pode estar vazia')
        .url('URL inválida'),
      platform: z
        .string({
          required_error: 'platform',
        })
        .min(1),
      trigger: z
        .string({
          required_error: 'event',
        })
        .min(1),
      bearerToken: z.string().optional(),
      empresaUuid: z.string().optional(),
      apiKey: z.string().optional(),
      apiUrl: z.string().optional(),
      listId: z.string().optional(),
      funnelId: z.string().optional(),
    })
    .superRefine((val, ctx) => {
      if (val.platform === 'notadoinfoprodutor') {
        if ((val.bearerToken || '').trim().length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.too_small,
            path: ['bearerToken'],
            message: 'bearerToken',
            inclusive: true,
            minimum: 1,
            type: 'string',
          })
        }
        if ((val.empresaUuid || '').trim().length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.too_small,
            path: ['empresaUuid'],
            message: 'empresaUuid',
            inclusive: true,
            minimum: 1,
            type: 'string',
          })
        }
      }

      if (val.platform === 'activecampaignout') {
        if ((val.apiKey || '').trim().length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.too_small,
            path: ['apiKey'],
            message: 'apiKey',
            inclusive: true,
            minimum: 1,
            type: 'string',
          })
        }
        if ((val.apiUrl || '').trim().length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.too_small,
            path: ['apiUrl'],
            message: 'apiUrl',
            inclusive: true,
            minimum: 1,
            type: 'string',
          })
        }
        if (val.trigger === 'LEAD_CREATED' && (val.listId || '').trim().length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.too_small,
            path: ['listId'],
            message: 'listId',
            inclusive: true,
            minimum: 1,
            type: 'string',
          })
        }
        if (val.trigger === 'LEAD_CREATED' && (val.funnelId || '').trim().length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.too_small,
            path: ['funnelId'],
            message: 'funnelId',
            inclusive: true,
            minimum: 1,
            type: 'string',
          })
        }
      }
    }),
  testOutput: z.object({
    url: z.string({ required_error: 'url' }).min(1, 'url'),
    trigger: z
      .string({
        required_error: 'event',
      })
      .min(1),
  }),
}

export default IntegrationSchema
