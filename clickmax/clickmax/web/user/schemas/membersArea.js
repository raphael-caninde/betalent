import { z } from 'zod'

const MembersAreaSchema = {
  create: z.object({
    name: z.string().min(1, 'name'),
    domain: z.string().min(1, 'domain'),
    url: z.string(),
    products: z.string()
  }),
  courses: z.object({
    modules: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        classes: z.array(
          z.object({
            id: z.string(),
            title: z.string().optional(),
            description: z.string().optional(),
            videoUrl: z.string().optional(),
            isFree: z.boolean().optional(),
            isAvailable: z.boolean().optional(),
            availableAfter: z.number().optional(),
            releaseOption: z.string(),
            videoOrigin: z.enum(['youtube', 'vimeo']).optional(),
            isEnableVideos: z.boolean(),
            isEnableDescription: z.boolean(),
            isEnableMaterial: z.boolean(),
            isCommentAllowed: z.boolean(),
            thumbnailUrl: z.string().optional(),
            attachments: z.array(
              z.object({
                name: z.string(),
                url: z.string(),
                filetype: z.string(),
                size: z.number(),
              })
            ).optional()
          })
        ),
      })
    )
  })
}

export default MembersAreaSchema

export const MemberAreaUserSchema = z.object({
  name: z.string().min(1, 'name'),
  lastName: z.string().min(1, 'lastName'),
  email: z.string().min(1, 'email'),
  phone: z.string().min(1, 'phone').optional(),
  address: z.string().min(1, 'address').optional(),
})
