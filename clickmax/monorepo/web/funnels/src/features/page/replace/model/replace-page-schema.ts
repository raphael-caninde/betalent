import type { ParseKeys } from 'i18next'
import { z } from 'zod'
import { slugRefineValidation, slugValidation } from '@/entities/domain/model/domain-validations'

export const replacePageSchema = z
  .object({
    name: z.string().min(1, 'templateForm.schema.name.required' as ParseKeys),
    description: z.string().optional().nullable(),
    domainId: z.string().min(1),
    originalSlug: z.string().optional(),
    type: z.string().min(1),
    originalDomainId: z.string().nullable().optional(),
    slug: slugValidation,
  })
  .superRefine((args, ctx) => slugRefineValidation({ ...args, errorPath: 'slug' }, ctx))
