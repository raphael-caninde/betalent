import { z } from 'zod'
import { isPhoneValid } from '@/utils/is-phone-valid'

const DomainSchema = {
  create: z.object({
    subdomain: z
      .string()
      .min(1, 'subdomain')
      .regex(/^[a-zA-Z0-9]+$/, { message: 'subdomainValidate' }),
    domain: z.string({ required_error: 'domain' }).min(1, 'domain'),
    project: z
      .string({
        required_error: 'project',
      })
      .min(1),
  }),
  createDomain: z.object({
    domain: z
      .string({ required_error: 'domain' })
      .regex(/^[a-zA-ZÀ-ú0-9-]+(\.[a-zA-ZÀ-ú0-9-]+)+$/, {
        message: 'domainValidate',
      })
      .min(1, 'domain'),
    subdomain: z
      .string({ required_error: 'subdomain' })
      .regex(/^[a-zA-ZÀ-ú0-9-]+$/, {
        message: 'domainValidate',
      })
      .min(1, 'subdomain'),
  }),
  updateScripts: z.object({
    scripts: z.string().optional(),
    scriptsHead: z.string().optional(),
    privacy: z.string().optional(),
    cookies: z.string().optional(),
    terms: z.string().optional(),
  }),
  updateTerms: z.object({
    scripts: z.string().optional(),
    privacy: z.string().optional(),
    cookies: z.string().optional(),
    terms: z.string().optional(),
  }),
  whatsappIntegration: z.object({
    number: z
      .string()
      .min(1, 'O número é obrigatório')
      .refine((value) => isPhoneValid(value), {
        message: 'Insira um número válido',
      }),
    message: z.string(),
    icon: z.string(),
    position: z.string(),
  }),
}

export default DomainSchema
