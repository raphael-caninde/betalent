import type { RefinementCtx } from 'zod'
import { ZodIssueCode, z } from 'zod'
import { domainRepository } from '@/repository/domain-repository'

const imageFileSchema = z.union([
  z.instanceof(File).refine((file: File) => file.type.startsWith('image/'), {
    message: 'O arquivo deve ser uma imagem válida',
  }),
  z.string(),
])

const FunnelSchema = {
  createTemplate: z.object({
    name: z.string().min(3, 'name'),
    slug: z.string().min(3, 'slug'),
    description: z.string().min(3, 'description'),
    domainId: z.string().min(3, 'domainId'),
    category: z.string().min(3, 'category').default('basic'),
    packName: z.string().min(3, 'packName'),
    isMainPackPage: z.boolean().default(true),
    tags: z.array(z.string()),
    thumbnail: imageFileSchema,
    type: z.string({ required_error: 'type' }),
    packImageUrl: imageFileSchema.optional().superRefine((val: unknown, ctx: RefinementCtx) => {
      const { isMainPackPage } = ctx as unknown as { isMainPackPage?: boolean }
      if (isMainPackPage && !val) {
        ctx.addIssue({
          code: 'custom',
          message: 'packImageUrl is required when isMainPackPage is true',
        })
        return false
      }
      return true
    }),
    hex: z
      .string()
      .optional()
      .default('eff1f7')
      .superRefine((val: string | undefined, ctx: RefinementCtx) => {
        const { isMainPackPage } = ctx as unknown as { isMainPackPage?: boolean }
        if (isMainPackPage && !val) {
          ctx.addIssue({
            code: 'custom',
            message: 'hex is required when isMainPackPage is true',
          })
          return false
        }
        return true
      }),
    productId: z
      .string()
      .optional()
      .superRefine((val: string | undefined, ctx: RefinementCtx) => {
        const { category } = ctx as unknown as { category?: string }
        if (category === 'special' && !val) {
          ctx.addIssue({
            code: 'custom',
            message: 'Product id is required when category is "special"',
          })
          return false
        }
        return true
      }),
    configs: z
      .object({
        formRedirectUrl: z.string().optional(),
        category: z.string().optional(),
      })
      .optional(),
  }),
  create: z
    .object({
      name: z.string().min(1, 'name'),
      description: z.string().optional().default(''),
      domainId: z
        .string()
        .optional()
        .refine((domainId: string | undefined) => !!domainId, { message: 'domain' }),
      category: z.string().min(3, 'category').default('basic'),
      categoryType: z.string().min(3, 'categoryType').default('basic'),
      steps: z.number().default(0),
      type: z.string().optional().nullable(),
      slug: z.string().min(1, 'url'),
      active: z.boolean().default(true),
      publishTemplate: z.boolean().default(false),
      productId: z.string().optional().nullable(),
    })
    .superRefine(({ category, productId }, ctx: RefinementCtx) => {
      if (category === 'special' && !productId) {
        ctx.addIssue({
          code: 'custom',
          message: 'productId',
        })
        return false
      }
      return true
    })
    .superRefine(async ({ slug, domainId }, ctx: RefinementCtx) => {
      const data = await domainRepository.verifyName({ domainId: domainId || '', slug })
      if ('error' in data) {
        ctx.addIssue({
          code: ZodIssueCode.custom,
          message: 'path',
          path: ['slug'],
        })
      }
    }),
  edit: z
    .object({
      name: z.string().min(1, 'name'),
      description: z.string().optional(),
      initialDomainId: z.string(),
      initialSlug: z.string(),
      domainId: z
        .string({
          required_error: 'domain',
        })
        .optional()
        .refine(
          (domainId) => {
            return !!domainId && domainId.length > 0
          },
          { message: 'domain' },
        ),
      slug: z.string().min(1, 'url'),
      active: z.boolean(),
      publishTemplate: z.boolean().optional(),
    })
    .superRefine(async ({ slug, domainId, initialSlug, initialDomainId }, ctx) => {
      if (initialSlug !== slug || initialDomainId !== domainId) {
        const data = await domainRepository.verifyName({
          domainId: domainId || '',
          slug,
          originalSlug: initialSlug,
          originalDomainId: initialDomainId,
        })

        if ('error' in data) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'path',
            path: ['slug'],
          })
        }
      }
    }),
  editTemplate: z.object({
    name: z.string().min(3, 'name'),
    slug: z.string().min(3, 'slug'),
    description: z.string().min(3, 'description'),
    domainId: z.string().min(3, 'domainId'),
    category: z.string().min(3, 'category').default('basic'),
    imageUrl: imageFileSchema.optional(),
    active: z.boolean().default(true),
    steps: z.number().default(0),
    type: z.string({
      required_error: 'type',
    }),
    productId: z
      .string()
      .optional()
      .superRefine((val: unknown, ctx: RefinementCtx) => {
        const { category } = ctx as unknown as { category?: string }
        if (category === 'special' && !val) {
          ctx.addIssue({
            code: 'custom',
            message: 'Product id is required when category is "special"',
          })
          return false
        }
        return true
      }),
    publishTemplate: z.boolean().default(false),
  }),
}
export default FunnelSchema
