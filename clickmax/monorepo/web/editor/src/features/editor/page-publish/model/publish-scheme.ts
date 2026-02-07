import type { ParseKeys } from 'i18next'
import { z } from 'zod'
import { slugRefineValidation, slugValidation } from '@/entities/domain/model/domain-validations'

export const publishPageSchema = z
  .object({
    domainId: z.string().min(1, 'updateFunnel.schema.domainId.required' as ParseKeys),
    slug: slugValidation,
    originalSlug: z.string().optional(),
    originalDomainId: z.string().nullable().optional(),
  })
  .superRefine((args, ctx) =>
    slugRefineValidation(
      {
        ...args,
        slug: args.slug,
        domainId: args.domainId,
        originalDomainId: args.originalDomainId,
        originalSlug: args.originalSlug,
        errorPath: 'slug',
      },
      ctx,
    ),
  )
