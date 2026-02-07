import { DomainsApi } from '@/api'
import { z } from 'zod'

const imageFileSchema = z.union([
  z.instanceof(File).refine(file => file.type.startsWith('image/'), {
    message: 'invalidImage',
  }),
  z.string(),
]).optional()

const PageSchema = {
  create: z.object({
    name: z.string().min('1', 'name'),
    domainId: z.string({
      required_error: 'domain'
    }).min('1'),
    type: z.string().optional().nullable(),
    steps: z.number().default(0),
    thumbnail: imageFileSchema,
    showVideos: z.boolean().default(true),
    videos: z.array(
      z.object({
        url: z.string().url({ message: 'invalidUrlVideo' }),
        title: z.string(),
      })
    ).optional().nullable(),
    category: z.string().min(3, 'category').default('basic'),
    path: z.string().min('1', 'url'),
    originalSlug: z.string().optional(),
    originalDomainId: z.string().nullable().optional(),
    active: z.boolean().default(true),
    description: z.string().optional().nullable(),
    publishTemplate: z.boolean().default(false),
    productId: z.string().optional().nullable().refine((val, ctx) => {
      if (ctx?.parent.category === 'special' && !val) {
        ctx.addIssue({
          code: 'custom',
          message: 'productId',
        })
        return false
      }
      return true
    }),
  })
    .superRefine(async ({ path, domainId, originalDomainId, originalSlug }, ctx) => {
      const data = await DomainsApi.verifyName({ domainId, slug: path, originalDomainId, originalSlug })

      if (data.error) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'path',
          path: ['path'],
        })
      }
    }),
}

export default PageSchema
