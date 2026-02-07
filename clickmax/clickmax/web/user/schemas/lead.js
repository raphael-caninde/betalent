import { z } from 'zod'
import { parsePhoneNumberFromString } from 'libphonenumber-js'

const nameSchema = z.string().optional()

const emailSchema = z.string().email('invalidEmail').optional()

const telephoneSchema = z
  .string()
  .optional()
  .transform(tel => tel?.replace(/\D/g, ''))
  .refine((tel) => {
    if (!tel) return true
    const phoneNumber = parsePhoneNumberFromString(`+${tel}`)
    return phoneNumber?.isValid()
  }, 'invalidTelephone')

const LeadSchema = {
  edit: z.object({
    name: nameSchema,
    email: emailSchema,
    telephone: telephoneSchema,
  }),
  create: z.object({
    name: nameSchema,
    email: emailSchema,
    telephone: telephoneSchema,
    tagIds: z.array(z.string()).optional(),
  }),
  importLeads: z.object({
    isFile: z.literal(true),
    terms: z.literal(true),
    tagIds: z.array(z.string())
  }),
}

export default LeadSchema
