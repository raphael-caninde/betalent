import type { ParseKeys } from 'i18next'
import { z } from 'zod'
import { slugRefineValidation, slugValidation } from '@/entities/domain/model/domain-validations'

export const updateFunnelSchema = z
  .object({
    name: z.string().min(1, 'updateFunnel.schema.name.required' as ParseKeys),
    description: z.string().optional(),
    domainId: z.string().min(1, 'updateFunnel.schema.domainId.required' as ParseKeys),
    active: z.boolean().default(false),
    path: slugValidation,
    originalSlug: z.string().optional(),
    originalDomainId: z.string().nullable().optional(),
  })
  .superRefine((args, ctx) =>
    slugRefineValidation({ ...args, slug: args.path, errorPath: 'path' }, ctx),
  )
