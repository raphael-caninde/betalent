import type { ParseKeys } from 'i18next'
import { z } from 'zod'
import { domainRepository } from '../api/domain-repository.js'

export const slugValidation = z
  .string()
  .min(1, 'common.schemas.slug.required' as ParseKeys)
  .regex(/^[a-z0-9](-?[a-z0-9])*$/, 'common.schemas.slug.invalid' as ParseKeys)

interface SlugRefineValidation {
  domainId?: string
  slug?: string
  originalDomainId?: string | null
  originalSlug?: string
  errorPath: string
}

export async function slugRefineValidation(
  { domainId, originalDomainId, originalSlug, slug, errorPath }: SlugRefineValidation,
  ctx: z.RefinementCtx,
) {
  if (!domainId || !slug) return
  try {
    await domainRepository.validateSlug({
      domainId,
      originalDomainId: originalDomainId || '',
      originalSlug: originalSlug || '',
      slug,
    })
  } catch (_error) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'common.schemas.slug.alreadyExists' as ParseKeys,
      path: [errorPath],
    })
  }
}
