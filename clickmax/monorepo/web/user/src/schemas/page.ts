import type { RefinementCtx } from 'zod'
import { ZodIssueCode, z } from 'zod'
import { domainRepository } from '@/repository/domain-repository'
import { isValidUrl } from '@/utils/is-valid-url'

interface FormValues {
  type?: string
  editorVersion?: string
  configs?: {
    formRedirectUrl?: string
  }
  category?: string
  isMainPackPage?: boolean
  productId?: string
  slug?: string
  domainId?: string
  initialSlug?: string
  initialDomainId?: string
}

const formRedirectUrlValidator = (values: FormValues, ctx: RefinementCtx) => {
  if (
    values.type === 'Captura' &&
    values.editorVersion !== 'v2' &&
    !values.configs?.formRedirectUrl
  ) {
    ctx.addIssue({
      message: 'formRedirectUrlRequired',
      code: 'custom',
      path: ['configs.formRedirectUrl'],
    })
  }

  if (
    values.type === 'Captura' &&
    values.editorVersion !== 'v2' &&
    !isValidUrl(values.configs?.formRedirectUrl || '')
  ) {
    ctx.addIssue({
      message: 'formRedirectUrlFormat',
      code: 'custom',
      path: ['configs.formRedirectUrl'],
    })
  }
}

const imageFileSchema = z.union([
  z.instanceof(File).refine((file: File) => file.type.startsWith('image/'), {
    message: 'O arquivo deve ser uma imagem válida',
  }),
  z.string(),
])

const PageSchema = {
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
      templateId: z.string().optional(),
      name: z.string().min(1, 'name'),
      description: z.string().optional(),
      domainId: z
        .string()
        .optional()
        .refine((domainId: string | undefined) => !!domainId, { message: 'domain' }),
      slug: z.string().min(1, 'url'),
      type: z.string({ required_error: 'type' }),
      configs: z
        .object({
          formRedirectUrl: z.string().optional(),
          category: z.string().optional(),
        })
        .optional(),
      publishTemplate: z.boolean().optional(),
      editorVersion: z.string().optional(),
    })
    // .superRefine(formRedirectUrlValidator)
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
      initialDomainId: z.string().optional(),
      initialSlug: z.string().optional(),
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
      type: z.string({
        required_error: 'type',
      }),
      seoName: z.string().min(1, 'name'),
      seoDescription: z.string().optional().nullable(),
      configs: z
        .object({
          formRedirectUrl: z.string().optional(),
          category: z.string().optional(),
        })
        .optional(),
      publishTemplate: z.boolean().optional(),
      editorVersion: z.string().optional(),
    })
    .superRefine((values, ctx) => formRedirectUrlValidator(values, ctx))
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
  editSEO: z.object({
    seoName: z.string().min(1, 'name'),
    seoDescription: z.string().optional(),
  }),
  editScript: z.object({
    script: z.string().optional(),
    scriptHead: z.string().optional(),
    scriptPixel: z.string().optional(),
    scriptGTM: z.string().optional(),
  }),
  editTemplate: z.object({
    name: z.string().min(3, 'name'),
    slug: z.string().min(3, 'slug'),
    description: z.string().min(3, 'description'),
    domainId: z.string().min(3, 'domainId'),
    category: z.string().min(3, 'category').default('basic'),
    packName: z.string().min(3, 'packName').nullish(),
    isMainPackPage: z.boolean().default(false),
    tags: z.array(z.string()),
    thumbnail: imageFileSchema,
    type: z.string({
      required_error: 'type',
    }),
    packImageUrl: imageFileSchema.optional(),
    hex: z
      .string()
      .optional()
      .default('eff1f7')
      .superRefine((val: unknown, ctx: RefinementCtx) => {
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
    configs: z
      .object({
        formRedirectUrl: z.string().optional(),
        category: z.string().optional(),
      })
      .optional(),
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
    publishTemplate: z.boolean().optional(),
  }),
}
export default PageSchema
