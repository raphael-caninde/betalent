import { z } from 'zod'

const LeadSchema = {
  edit: z.object({
    name: z.string().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    document: z.string().optional(),
    birthday: z.date().optional(),
    email: z.string().email(),
    telephone: z
      .string()
      .transform((value) => value.replace(/\D/g, ''))
      .refine((value) => /^\d+$/.test(value)),
    address: z
      .object({
        zipCode: z.string().optional(),
        country: z.string().optional(),
        state: z.string().optional(),
        city: z.string().optional(),
        neighborhood: z.string().optional(),
        street: z.string().optional(),
        number: z.string().optional(),
        complement: z.string().optional(),
      })
      .optional(),
  }),
  create: z.object({
    name: z.string().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    email: z.string().email(),
    telephone: z
      .string()
      .transform((value) => value.replace(/\D/g, ''))
      .refine((value) => /^\d+$/.test(value)),
    tagIds: z.array(z.string()).optional(),
  }),
  importLeads: z.object({
    isFile: z.literal(true),
    terms: z.literal(true),
  }),
}

export default LeadSchema
